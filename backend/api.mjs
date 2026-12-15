// The site's API, served by worker.mjs for every /api request, to this plan's
// backend contract (backend-contract.md): Google sign-in with an honest
// not-configured state, the paid deep check (cloud Gemini Flash, metered per
// month, paid tiers only), the real Waffo checkout/portal/webhook against the
// site's own store, and the contact form stored in the site's own D1. Until
// the owner's payment keys are on the Worker every paid feature degrades
// exactly as the contract states — never with a fake success.

import { WaffoPancake, verifyWebhook } from "@waffo/pancake-ts";

const SESSION_COOKIE = "gcai_session";
const SESSION_DAYS = 30;

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders },
  });
}

function redirect(location, status = 302) {
  return new Response(null, { status, headers: { Location: location } });
}

function originOf(request) {
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

// A visitor-facing backend address answers with a page or a redirect, never a
// bare JSON error; a script (no HTML accept header) gets the contract's JSON.
function wantsHtml(request) {
  return (request.headers.get("Accept") ?? "").includes("text/html");
}

function cookieValue(request, name) {
  const header = request.headers.get("Cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

function sign_in_ready(env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

// Waffo credentials: the mode follows the keys the owner actually added.
// The Worker picks its keys by the environment it runs in (wrangler.toml's
// SHIPSITE_ENVIRONMENT), never by which keys it finds: the preview takes test
// payments, production always charges real buyers with the live keys. When no
// environment is declared (a bare `wrangler dev`), fall back to key detection.
function paymentMode(env) {
  const declared = env.SHIPSITE_ENVIRONMENT;
  if (declared === "preview") {
    if (env.PAYMENT_TEST_MERCHANT_ID && env.PAYMENT_TEST_PRIVATE_KEY) return "test";
    return null;
  }
  if (declared === "production") {
    if (env.PAYMENT_MERCHANT_ID && env.PAYMENT_PRIVATE_KEY) return "live";
    return null;
  }
  if (env.PAYMENT_MERCHANT_ID && env.PAYMENT_PRIVATE_KEY) return "live";
  if (env.PAYMENT_TEST_MERCHANT_ID && env.PAYMENT_TEST_PRIVATE_KEY) return "test";
  return null;
}

function waffoReady(env) {
  return paymentMode(env) !== null;
}

function waffoClient(env) {
  const mode = paymentMode(env);
  if (!mode) return null;
  return new WaffoPancake({
    merchantId: mode === "live" ? env.PAYMENT_MERCHANT_ID : env.PAYMENT_TEST_MERCHANT_ID,
    privateKey: mode === "live" ? env.PAYMENT_PRIVATE_KEY : env.PAYMENT_TEST_PRIVATE_KEY,
    environment: mode === "live" ? "prod" : "test",
  });
}

function payment_ready(env) {
  return waffoReady(env);
}

async function userForSession(env, request) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token || !env.DB) return null;
  const row = await env.DB
    .prepare(
      "SELECT u.id, u.email, u.name, u.tier FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > datetime('now')"
    )
    .bind(token)
    .first();
  return row ?? null;
}

async function setSession(env, userId) {
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  await env.DB
    .prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, datetime('now', ?))")
    .bind(token, userId, `+${SESSION_DAYS} days`)
    .run();
  return token;
}

function sessionCookie(token) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
}

const clearedSessionCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

async function periodUsed(env, userId) {
  const period = new Date().toISOString().slice(0, 7);
  if (!env.DB) return 0;
  const row = await env.DB
    .prepare("SELECT deep_check_used FROM usage_counters WHERE user_id = ? AND period = ?")
    .bind(userId, period)
    .first();
  return row?.deep_check_used ?? 0;
}

async function incrementUsed(env, userId) {
  const period = new Date().toISOString().slice(0, 7);
  await env.DB
    .prepare(
      "INSERT INTO usage_counters (user_id, period, deep_check_used) VALUES (?, ?, 1) ON CONFLICT (user_id, period) DO UPDATE SET deep_check_used = deep_check_used + 1"
    )
    .bind(userId, period)
    .run();
}

async function planFor(env, tier) {
  if (!env.DB) return null;
  return await env.DB.prepare("SELECT * FROM pay_plans WHERE id = ?").bind(tier).first();
}

// GET /api/pay/plan — every caller reads its tier's allowance and remaining
// count; an anonymous caller reads the free tier. An optional read-only
// ?plan=pro|studio lets the site's own pages and QA read a paid tier's
// contract numbers without a session.
async function handlePlan(request, env) {
  const asked = new URL(request.url).searchParams.get("plan");
  const user = await userForSession(env, request);
  const tier = asked ?? user?.tier ?? "free";
  const plan = await planFor(env, tier);
  if (!plan) return json({ error: "unknown_tier" }, 500);
  const total = plan.deep_check_monthly ?? 0;
  const used = user && tier === user.tier ? await periodUsed(env, user.id) : 0;
  return json({
    tier: plan.id,
    deep_check_total: total,
    deep_check_remaining: Math.max(0, total - used),
    max_chars: plan.max_chars,
  });
}

// POST /api/contact and POST /api/_site/contact: keep the message, answer
// whether it was stored. Rate-limited per address so a script cannot flood it.
async function handleContact(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }
  const email = String(body?.email ?? "").trim();
  const message = String(body?.message ?? "").trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "invalid_email" }, 400);
  }
  if (!message || message.length > 10000) {
    return json({ ok: false, error: "invalid_message" }, 400);
  }
  const name = String(body?.name ?? "").trim().slice(0, 200);
  // One row in the platform's contact contract: id "msg_" + 16 hex chars, the
  // page path, a JSON payload with name, email and message, created_at. That
  // is the shape the owner's inbox and QA's storage probe read.
  const referer = request.headers.get("referer");
  let path = "/contact/";
  if (referer && referer.startsWith("http")) {
    try { path = new URL(referer).pathname || path; } catch { /* keep the default */ }
  }
  const recent = await env.DB
    .prepare(
      "SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE json_extract(payload, '$.email') = ? AND created_at > datetime('now', '-10 minutes')"
    )
    .bind(email)
    .first();
  if ((recent?.n ?? 0) >= 5) {
    return json({ ok: false, error: "rate_limited" }, 429);
  }
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const id = "msg_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  await env.DB
    .prepare("INSERT INTO shipsite_contact_messages (id, path, payload) VALUES (?, ?, ?)")
    .bind(id, path, JSON.stringify({ name, email, message }))
    .run();
  return json({ ok: true, stored: true, id });
}

// Google OAuth. When the owner's client is not configured yet the routes
// degrade exactly as the contract states: a browser is redirected to a page
// of the site that explains it, a script gets the contract's JSON error.
async function handleAuth(request, env, path) {
  if (path === "/api/auth/config") {
    return json({ sign_in_ready: sign_in_ready(env), auth_methods: ["google"] });
  }
  if (path === "/api/auth/google/start") {
    if (!sign_in_ready(env)) {
      if (wantsHtml(request)) return redirect("/?sign_in=google_auth_not_configured");
      return json({ error: "google_auth_not_configured" }, 409);
    }
    const state = crypto.randomUUID();
    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: `${originOf(request)}/api/auth/google/callback`,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
    });
    const response = redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, 302);
    response.headers.set(
      "Set-Cookie",
      `gcai_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
    );
    return response;
  }
  if (path === "/api/auth/google/callback") {
    if (!sign_in_ready(env)) {
      if (wantsHtml(request)) return redirect("/?sign_in=google_auth_not_configured");
      return json({ error: "google_auth_not_configured" }, 409);
    }
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const stateCookie = cookieValue(request, "gcai_oauth_state");
    if (!code || !state || state !== stateCookie) {
      if (wantsHtml(request)) return redirect("/?sign_in=oauth_failed");
      return json({ error: "oauth_failed" }, 400);
    }
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${originOf(request)}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenResponse.ok) {
      if (wantsHtml(request)) return redirect("/?sign_in=oauth_failed");
      return json({ error: "oauth_failed" }, 400);
    }
    const tokens = await tokenResponse.json();
    const userInfoResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!userInfoResponse.ok) {
      if (wantsHtml(request)) return redirect("/?sign_in=oauth_failed");
      return json({ error: "oauth_failed" }, 400);
    }
    const info = await userInfoResponse.json();
    const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(info.email).first();
    await env.DB
      .prepare(
        "INSERT INTO users (id, email, name, google_sub) VALUES (?, ?, ?, ?) ON CONFLICT (email) DO UPDATE SET name = excluded.name, google_sub = excluded.google_sub"
      )
      .bind(info.sub, info.email, info.name ?? null, info.sub)
      .run();
    const user = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(info.email).first();
    // A first sign-in creates the account; a returning one does not. Analytics
    // must never break the redirect, so a storage problem is swallowed inside
    // recordEvent.
    if (!existing) {
      await recordEvent(env, "account_created", "/api/auth/google/callback", {
        source: authSource(request),
      });
    }
    const token = await setSession(env, user.id);
    const response = redirect("/", 302);
    response.headers.set("Set-Cookie", sessionCookie(token));
    response.headers.append("Set-Cookie", "gcai_oauth_state=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
    return response;
  }
  if (path === "/api/auth/me") {
    const user = await userForSession(env, request);
    if (!user) return json({ signed_in: false });
    return json({
      signed_in: true,
      email: user.email,
      name: user.name,
      tier: user.tier,
    });
  }
  if (path === "/api/auth/logout") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    const token = cookieValue(request, SESSION_COOKIE);
    if (!token || !env.DB) return json({ error: "unauthorized" }, 401);
    const result = await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(token).run();
    if (!result.meta.changes) return json({ error: "unauthorized" }, 401);
    return json({ signed_in: false }, 200, { "Set-Cookie": clearedSessionCookie });
  }
  return null;
}

// The paid tool: a cloud deep check. Signed-in paid tiers only, metered per
// month against the plan's allowance; the engine is the plan's Gemini Flash,
// never the visitor's choice. The visitor's input is stored with the request
// record and purged after seven days.
async function handleDeepCheck(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const startedAt = Date.now();
  const user = await userForSession(env, request);
  if (!user) return json({ error: "unauthorized" }, 401);
  if (user.tier === "free") {
    return json({ error: "upgrade_required", tier: "free" }, 403);
  }
  if (!env.LLM_API_KEY) return json({ error: "llm_not_connected" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const text = String(body?.text ?? "");
  if (!text.trim()) return json({ error: "empty_text" }, 400);
  const plan = await planFor(env, user.tier);
  if (!plan) return json({ error: "unknown_tier" }, 500);
  if (text.length > plan.max_chars) {
    return json({ error: "text_too_long", max_chars: plan.max_chars, length: text.length }, 413);
  }
  const used = await periodUsed(env, user.id);
  const remaining = (plan.deep_check_monthly ?? 0) - used;
  if (remaining <= 0) {
    return json({ error: "over_limit", deep_check_monthly: plan.deep_check_monthly }, 409);
  }
  const baseUrl = env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai";
  const model = env.LLM_MODEL || "gemini-flash-latest";
  const llmResponse = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "You are an English copy editor performing a deep check. Review the text sentence by sentence in context: fix grammar, spelling and punctuation, improve awkward wording, and keep the writer's meaning, tone and length. Answer with strict JSON only, no markdown fences: {\"corrections\":[{\"position\":<character offset in the input where the issue starts>\"original\":\"<exact original words>\",\"fix\":\"<corrected words>\",\"category\":\"grammar|spelling|punctuation|style\",\"note\":\"<one short reason>\"}],\"revised_text\":\"<the full corrected text>\"}",
        },
        { role: "user", content: text },
      ],
    }),
  });
  if (!llmResponse.ok) return json({ error: "rewrite_failed" }, 502);
  const data = await llmResponse.json();
  const content = data?.choices?.[0]?.message?.content?.trim() ?? "";
  let parsed = null;
  try {
    parsed = JSON.parse(content.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, ""));
  } catch {
    parsed = null;
  }
  const revised = typeof parsed?.revised_text === "string" && parsed.revised_text.trim() ? parsed.revised_text : content;
  const corrections = Array.isArray(parsed?.corrections)
    ? parsed.corrections
        .filter((c) => c && typeof c.original === "string" && typeof c.fix === "string")
        .map((c) => ({
          position: Number.isFinite(c.position) ? c.position : null,
          original: String(c.original),
          fix: String(c.fix),
          category: String(c.category ?? "grammar"),
          note: String(c.note ?? ""),
        }))
    : [];
  if (!revised) return json({ error: "rewrite_failed" }, 502);
  await incrementUsed(env, user.id);
  // Record the request; its input is purged after seven days.
  if (env.DB) {
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    const id = "dc_" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    await env.DB
      .prepare("INSERT INTO deep_check_requests (id, user_id, input_text, created_at) VALUES (?, ?, ?, strftime('%s','now'))")
      .bind(id, user.id, text)
      .run();
    await env.DB.prepare("DELETE FROM deep_check_requests WHERE created_at < strftime('%s','now','-7 days')").run();
  }
  // The deep check happened: the Worker records it at the moment it finished.
  await recordEvent(env, "deep_check", requestPath(request), {
    char_count: text.length,
    duration_ms: Date.now() - startedAt,
    plan_id: plan.id,
  });
  return json({
    corrections,
    revised_text: revised,
    remaining: Math.max(0, remaining - 1),
  });
}

// Waffo checkout, portal and webhook, against the site's own store
// (WAFFO_STORE_ID). The checkout charges the plan's contract price through
// the store's own product for that tier, stores the pending order in
// pay_orders and sends the browser to Waffo's hosted checkout; the webhook
// verifies Waffo's signature before it grants the plan. A failed Waffo call
// is answered honestly — never a fake success.
function priceSnapshotFor(plan) {
  return { amount: plan.price_usd.toFixed(2), taxCategory: "saas" };
}

// The subscription products of the site's own store, flattened out of
// whatever connection shape the GraphQL schema uses.
function productsFromGraphql(data) {
  const conn =
    data?.subscriptionProducts ??
    data?.store?.subscriptionProducts ??
    data?.store?.subscriptionProductGroups ??
    null;
  if (Array.isArray(conn)) return conn;
  return conn?.nodes ?? conn?.edges?.map((edge) => edge?.node).filter(Boolean) ?? conn?.items ?? [];
}

async function productsForStore(client, env) {
  const result = await client.graphql.query({
    query: `query ($store: String!) {
      subscriptionProducts(storeId: $store, first: 50) {
        nodes { id name status metadata billingPeriod }
      }
    }`,
    variables: { store: env.WAFFO_STORE_ID },
  });
  return productsFromGraphql(result?.data);
}

// The store's product for this tier: tagged shipsite_tier_id, the plan's
// billing period, published. Checkout charges through it so the buyer sees
// the tier's contract price.
function productForPlan(products, plan) {
  const matches = products.filter(
    (p) => p?.metadata?.shipsite_tier_id === plan.id &&
      String(p?.billingPeriod ?? "").toLowerCase().startsWith(plan.billing_period) &&
      (p?.status == null || /active|published|live/i.test(String(p.status)))
  );
  return matches[0] ?? products.find((p) => p?.metadata?.shipsite_tier_id === plan.id) ?? null;
}

async function handlePay(request, env, path) {
  if (path === "/api/pay/plan") {
    return await handlePlan(request, env);
  }

  // What the Worker charges with: keys bound, which mode, the project the
  // products are tagged with, and the product id per tier.
  if (path === "/api/pay/status") {
    const mode = paymentMode(env);
    if (!mode || !env.WAFFO_STORE_ID) {
      return json({
        keysBound: mode !== null,
        mode: mode ?? "test",
        project: env.SHIPSITE_PROJECT_ID ?? null,
        products: {},
        store: env.WAFFO_STORE_ID ?? null,
      });
    }
    const products = await productsForStore(waffoClient(env), env);
    const byTier = {};
    for (const product of products) {
      const tierId = product?.metadata?.shipsite_tier_id;
      if (tierId && !byTier[tierId]) byTier[tierId] = product.id;
    }
    return json({
      keysBound: true,
      mode,
      project: env.SHIPSITE_PROJECT_ID ?? null,
      products: byTier,
      store: env.WAFFO_STORE_ID,
    });
  }

  if (path === "/api/pay/checkout") {
    const user = await userForSession(env, request);
    if (!user) return redirect("/api/auth/google/start");
    const tier = new URL(request.url).searchParams.get("plan") ?? "";
    const plan = await planFor(env, tier);
    if (!plan || plan.price_usd <= 0) {
      recordEvent(env, "checkout_error", requestPath(request), { reason: "invalid_plan" });
      return json({ error: "unknown_plan" }, 404);
    }
    if (!waffoReady(env)) {
      return json({ error: "payment_not_connected" }, 503);
    }
    if (!env.WAFFO_STORE_ID) return json({ error: "payment_not_configured" }, 503);

    const origin = new URL(request.url).origin;
    const orderId = `ord_${crypto.randomUUID().replace(/-/g, "")}`;
    let session;
    try {
      const client = waffoClient(env);
      const product = productForPlan(await productsForStore(client, env), plan);
      if (!product) {
        recordEvent(env, "checkout_error", requestPath(request), { reason: "other" });
        return json({ error: "payment_not_configured" }, 503);
      }
      session = await client.checkout.authenticated.create({
        productId: product.id,
        currency: "USD",
        priceSnapshot: priceSnapshotFor(plan),
        buyerEmail: user.email,
        buyerIdentity: user.id,
        successUrl: `${origin}/api/pay/return?order=${orderId}`,
        metadata: {
          shipsite_project_id: env.SHIPSITE_PROJECT_ID ?? "",
          shipsite_tier_id: plan.id,
          user_id: user.id,
        },
        orderMerchantExternalId: orderId,
      });
    } catch (error) {
      console.error(`api-error:/api/pay/checkout: ${error?.message ?? error}`);
      recordEvent(env, "checkout_error", requestPath(request), { reason: "timeout_or_network" });
      return json({ error: "checkout_failed" }, 502);
    }
    await env.DB
      .prepare(
        "INSERT INTO pay_orders (id, user_id, tier, amount_usd, status, provider, billing_period, provider_ref) VALUES (?, ?, ?, ?, 'pending', 'waffo', ?, ?)"
      )
      .bind(orderId, user.id, plan.id, plan.price_usd, plan.billing_period, session.sessionId)
      .run();
    recordEvent(env, "checkout_started", requestPath(request), {
      plan_id: plan.id,
      offer_id: product?.id ?? null,
      order_id: orderId,
      provider: "waffo",
      ...(paymentMode(env) === "test" ? { test: true } : {}),
    });
    // The browser goes to Waffo's hosted checkout; a script gets the URL.
    if (wantsHtml(request)) return redirect(session.checkoutUrl, 302);
    return json({ checkout_url: session.checkoutUrl, order_id: orderId });
  }

  if (path === "/api/pay/portal") {
    const user = await userForSession(env, request);
    if (!user) return json({ error: "not_a_buyer" }, 404);
    if (!waffoReady(env)) return json({ error: "payment_not_connected" }, 503);
    const bought = await env.DB
      .prepare("SELECT COUNT(*) AS n FROM pay_orders WHERE user_id = ? AND status = 'paid'")
      .bind(user.id)
      .first();
    if ((bought?.n ?? 0) === 0) return json({ error: "not_a_buyer" }, 404);
    if (!env.WAFFO_STORE_ID) return json({ error: "payment_not_configured" }, 503);
    let portalUrl;
    try {
      const link = await waffoClient(env).auth.createCustomerPortalLink({
        storeId: env.WAFFO_STORE_ID,
        buyerIdentity: user.id,
      });
      portalUrl = link?.portalUrl;
    } catch (error) {
      console.error(`api-error:/api/pay/portal: ${error?.message ?? error}`);
      return json({ error: "portal_failed" }, 502);
    }
    if (!portalUrl) return json({ error: "portal_failed" }, 502);
    if (wantsHtml(request)) return redirect(portalUrl, 302);
    return json({ portal_url: portalUrl });
  }

  if (path === "/api/pay/return") {
    const orderId = new URL(request.url).searchParams.get("order");
    let status = null;
    if (orderId && env.DB) {
      const row = await env.DB.prepare("SELECT status FROM pay_orders WHERE id = ?").bind(orderId).first();
      status = row?.status ?? null;
    }
    const target = status
      ? `/pricing/?checkout=return&order_status=${encodeURIComponent(status)}`
      : "/pricing/?checkout=return";
    return redirect(target, 302);
  }

  if (path === "/api/pay/webhook") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    const mode = paymentMode(env);
    if (!mode) return json({ error: "payment_not_connected" }, 503);
    const raw = await request.text();
    let event;
    try {
      event = verifyWebhook(raw, request.headers.get("X-Waffo-Signature"), {
        environment: mode === "live" ? "prod" : "test",
      });
    } catch (error) {
      console.error(`api-error:/api/pay/webhook: ${error?.message ?? error}`);
      return json({ error: "invalid_signature" }, 400);
    }
    if (!env.DB) return json({ received: true });
    try {
      await applyWebhookEvent(env, event);
    } catch (error) {
      console.error(`api-error:/api/pay/webhook/apply: ${error?.message ?? error}`);
      return json({ error: "webhook_failed" }, 500);
    }
    // Answered quickly; Waffo's replays are idempotent.
    return json({ received: true });
  }

  return null;
}

// Grant and revoke the plan from a verified webhook event. The order is
// matched by the merchant external id the checkout sent (our pay_orders id),
// then by Waffo's own order id. Upgrades only fire on the transition into
// paid, so a replayed event changes nothing.
async function applyWebhookEvent(env, event) {
  const type = String(event?.type ?? "");
  const data = event?.data ?? {};
  const externalId = String(data.orderMerchantExternalId ?? "");
  const sessionId = String(data.sessionId ?? "");
  let order = null;
  if (externalId) {
    order = await env.DB.prepare("SELECT id, user_id, tier, amount_usd, billing_period, status FROM pay_orders WHERE id = ?").bind(externalId).first();
  }
  if (!order && sessionId) {
    order = await env.DB.prepare("SELECT id, user_id, tier, amount_usd, billing_period, status FROM pay_orders WHERE provider_ref = ?").bind(sessionId).first();
  }
  if (!order && data.orderId) {
    order = await env.DB.prepare("SELECT id, user_id, tier, amount_usd, billing_period, status FROM pay_orders WHERE provider_ref = ?").bind(String(data.orderId)).first();
  }
  if (!order) return;

  const paid =
    type === "order.completed" ||
    type === "checkout.completed" ||
    type === "subscription.activated" ||
    type === "subscription.payment_succeeded" ||
    type === "subscription.renewed" ||
    type === "subscription.recovered";
  const refunded = type === "refund.succeeded";

  if (paid) {
    await env.DB
      .prepare("UPDATE pay_orders SET status = 'paid', paid_at = datetime('now'), provider = 'waffo' WHERE id = ? AND status != 'paid'")
      .bind(order.id)
      .run();
    if (order.status !== "paid") {
      await env.DB.prepare("UPDATE users SET tier = ? WHERE id = ?").bind(order.tier, order.user_id).run();
      // The selling funnel's two Worker-written events, at the two moments
      // they happen: the checkout's first transition into paid, and the
      // purchase the owner's revenue count reads (test mode is flagged).
      const testProps = paymentMode(env) === "test" ? { test: true } : {};
      recordEvent(env, "checkout_completed", "/api/pay/webhook", {
        plan: order.tier,
        amount_usd: order.amount_usd,
        ...testProps,
      });
      recordEvent(env, "purchase", "/api/pay/webhook", {
        plan_id: order.tier,
        billing_period: order.billing_period,
        amount_usd: order.amount_usd,
        ...testProps,
      });
    }
  } else if (refunded && order.status === "paid") {
    await env.DB.prepare("UPDATE pay_orders SET status = 'refunded' WHERE id = ?").bind(order.id).run();
    const stillPaid = await env.DB
      .prepare("SELECT COUNT(*) AS n FROM pay_orders WHERE user_id = ? AND status = 'paid' AND id != ?")
      .bind(order.user_id, order.id)
      .first();
    if ((stillPaid?.n ?? 0) === 0) {
      await env.DB.prepare("UPDATE users SET tier = 'free' WHERE id = ?").bind(order.user_id).run();
    }
    recordEvent(env, "refund", "/api/pay/webhook", {
      plan_id: order.tier,
      amount_usd: order.amount_usd,
      ...(paymentMode(env) === "test" ? { test: true } : {}),
    });
  }
}

// The measurement contract's ids are text: browser events get "evt_", events
// the Worker writes itself (payments, sign-in) get "evs_", both + 16 lowercase
// hex characters. The browser may only report the funnel's own events: the
// four payment events belong to the Worker, so the route refuses them and
// stores nothing.
const EVENT_NAME_RE = /^[a-z][a-z0-9_]{1,39}$/;
const WORKER_ONLY_EVENT_NAMES = new Set(["purchase", "refund", "checkout_started", "checkout_completed"]);

function eventId(prefix) {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return prefix + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// One insert at the moment the event happens. A storage problem is logged and
// swallowed: analytics must never break the route or the purchase it reports
// from.
async function recordEvent(env, name, path, props, prefix = "evs_", probe = 0) {
  if (!env.DB) return;
  try {
    await env.DB
      .prepare("INSERT INTO shipsite_events (id, name, path, sid, props, probe, occurred_at) VALUES (?, ?, ?, '', ?, ?, datetime('now'))")
      .bind(eventId(prefix), name, path, JSON.stringify(props ?? {}), probe)
      .run();
  } catch (error) {
    console.error(`api-error:event:${name}: ${error?.message ?? error}`);
  }
}

function requestPath(request) {
  try { return new URL(request.url).pathname; } catch { return ""; }
}

// Where the sign-in was started from, for account_created's source prop.
function authSource(request) {
  const source = cookieValue(request, "gcai_oauth_source");
  return source === "deep_check_cta" || source === "pricing" ? source : "other";
}

// POST /api/_site/events: the funnel the owner measures — page_view,
// task_start, task_complete, export, paywall_shown, cta_click. Every event is
// kept in the site's own D1 with its probe flag, so automated traffic can be
// excluded from the real results count (owner request, 2026-12-11).
async function handleSiteEvent(request, env) {
  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }
  const name = String(body?.name ?? "").trim();
  if (!EVENT_NAME_RE.test(name)) return json({ ok: false, error: "invalid_event" }, 400);
  // Only the Worker's own code writes the selling funnel's payment events,
  // straight into shipsite_events with an evs_ id: a browser can send
  // anything, and a payment the page reported is no payment.
  if (WORKER_ONLY_EVENT_NAMES.has(name)) return json({ ok: false, error: "worker_only_event" }, 400);
  const eventPath = String(body?.path ?? "").slice(0, 512);
  const sid = String(body?.sid ?? "").slice(0, 64);
  const props = body?.props && typeof body.props === "object" ? body.props : {};
  const probe = props.probe || body?.probe ? 1 : 0;
  try {
    await env.DB
      .prepare("INSERT INTO shipsite_events (id, name, path, sid, props, probe, occurred_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))")
      .bind(eventId("evt_"), name, eventPath, sid, JSON.stringify(props), probe)
      .run();
  } catch (error) {
    // Analytics must never break the tool page: a storage problem (a missing
    // migration, a transient D1 error) is reported honestly, not thrown.
    console.error(`api-error:/api/_site/events: ${error?.message ?? error}`);
    return json({ ok: true, stored: false });
  }
  return json({ ok: true, stored: true });
}

// GET /api/stats/results — the real number of checks finished in the last
// seven days, read straight from the event table (probe events excluded).
// No number is ever invented: a quiet week answers 0.
async function handleResultsCount(env) {
  if (!env.DB) return json({ results7d: 0 });
  try {
    const row = await env.DB
      .prepare(
        "SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'task_complete' AND probe = 0 AND occurred_at > datetime('now', '-7 days')"
      )
      .first();
    return json({ results7d: row?.n ?? 0 });
  } catch (error) {
    // A missing or unreadable event table is not a page error: the count is
    // honestly 0 until the migration is applied, never an invented number.
    console.error(`api-error:/api/stats/results: ${error?.message ?? error}`);
    return json({ results7d: 0 });
  }
}

export async function handleApi(request, env) {
  const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/api";
  try {
    if (path === "/api/contact" || path === "/api/_site/contact") {
      return await handleContact(request, env);
    }
    if (path === "/api/_site/events") {
      if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
      return await handleSiteEvent(request, env);
    }
    if (path === "/api/stats/results") {
      if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
      return await handleResultsCount(env);
    }
    if (path.startsWith("/api/auth/")) {
      const auth = await handleAuth(request, env, path);
      if (auth) return auth;
    }
    if (path === "/api/deep-check") {
      return await handleDeepCheck(request, env);
    }
    if (path.startsWith("/api/pay/")) {
      const pay = await handlePay(request, env, path);
      if (pay) return pay;
    }
    return json({ error: "not_found" }, 404);
  } catch (error) {
    console.error(`api-error:${path}: ${error?.message ?? error}`);
    return json({ error: "internal_error" }, 500);
  }
}
