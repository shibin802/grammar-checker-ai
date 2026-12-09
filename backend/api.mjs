// The site's API, served by worker.mjs for every /api request.
// Free-first launch: sign-in and payments answer honestly about not being
// configured yet (the pages carry no buy or sign-in control while it is), and
// the two routes a visitor really uses — the contact form and the readiness
// probe — do their full job.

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

function cookieValue(request, name) {
  const header = request.headers.get("Cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") ?? "unknown";
}

function sign_in_ready(env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

async function userForSession(env, request) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token || !env.DB) return null;
  const row = await env.DB
    .prepare(
      "SELECT u.id, u.email, u.name, u.tier FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > datetime('now')"
    )
    .bind(token)
    .first();
  return row ?? null;
}

async function setSession(env, userId) {
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  await env.DB
    .prepare(
      "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', ?))"
    )
    .bind(token, userId, `+${SESSION_DAYS} days`)
    .run();
  return token;
}

function sessionCookie(token) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`;
}

const clearedSessionCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

function planState(plan, used) {
  return {
    tier: plan.tier,
    label: plan.label,
    price_usd: plan.price_usd,
    period: plan.period,
    rewrites_monthly: plan.rewrites_monthly,
    max_check_chars: plan.max_check_chars,
    rewrites_remaining: Math.max(0, plan.rewrites_monthly - used),
  };
}

async function monthUsed(env, userId) {
  const month = new Date().toISOString().slice(0, 7);
  if (!env.DB) return 0;
  const row = await env.DB
    .prepare("SELECT rewrites_used FROM usage_counters WHERE user_id = ? AND month = ?")
    .bind(userId, month)
    .first();
  return row?.rewrites_used ?? 0;
}

async function incrementUsed(env, userId) {
  const month = new Date().toISOString().slice(0, 7);
  await env.DB
    .prepare(
      "INSERT INTO usage_counters (user_id, month, rewrites_used) VALUES (?, ?, 1) ON CONFLICT (user_id, month) DO UPDATE SET rewrites_used = rewrites_used + 1"
    )
    .bind(userId, month)
    .run();
}

async function planFor(env, tier) {
  if (!env.DB) return null;
  return await env.DB.prepare("SELECT * FROM plans WHERE tier = ?").bind(tier).first();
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

// Google OAuth. When the owner's client is not configured yet, a script gets
// the 409 JSON and a browser a redirect to a page of the site that explains it.
async function handleAuth(request, env, path) {
  if (path === "/api/auth/config") {
    return json({ sign_in_ready: sign_in_ready(env) });
  }
  if (path === "/api/auth/google/start") {
    if (!sign_in_ready(env)) {
      const wantsHtml = (request.headers.get("Accept") ?? "").includes("text/html");
      if (wantsHtml) return redirect("/contact/?signin=unavailable");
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
    return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, 302);
  }
  if (path === "/api/auth/google/callback") {
    if (!sign_in_ready(env)) return redirect("/contact/?signin=unavailable");
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const stateCookie = cookieValue(request, "gcai_oauth_state");
    if (!code || !state || state !== stateCookie) return redirect("/?signin=failed");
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
    if (!tokenResponse.ok) return redirect("/?signin=failed");
    const tokens = await tokenResponse.json();
    const userInfoResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (!userInfoResponse.ok) return redirect("/?signin=failed");
    const info = await userInfoResponse.json();
    await env.DB
      .prepare(
        "INSERT INTO users (id, email, name) VALUES (?, ?, ?) ON CONFLICT (email) DO UPDATE SET name = excluded.name"
      )
      .bind(info.sub, info.email, info.name ?? null)
      .run();
    const user = await env.DB.prepare("SELECT id FROM users WHERE email = ?").bind(info.email).first();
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
    const token = cookieValue(request, SESSION_COOKIE);
    if (token && env.DB) {
      await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    }
    return json({ ok: true }, 200, { "Set-Cookie": clearedSessionCookie });
  }
  return null;
}

// The paid tool: a cloud sentence rewrite. Signed-in and within the plan's
// allowance only; the engine is the plan's LLM, never the visitor's choice.
async function handleRewrite(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const user = await userForSession(env, request);
  if (!user) return json({ error: "signed_out" }, 401);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  const text = String(body?.text ?? "");
  if (!text.trim()) return json({ error: "empty_text" }, 400);
  if (!env.LLM_API_KEY) return json({ error: "api_key_missing" }, 503);
  const plan = await planFor(env, user.tier);
  if (!plan) return json({ error: "unknown_tier" }, 500);
  if (text.length > plan.max_check_chars) {
    return json(
      { error: "text_too_long", max_check_chars: plan.max_check_chars, length: text.length },
      413
    );
  }
  const used = await monthUsed(env, user.id);
  const remaining = plan.rewrites_monthly - used;
  if (remaining <= 0) {
    return json(
      { error: "allowance_exhausted", rewrites_monthly: plan.rewrites_monthly },
      429
    );
  }
  const baseUrl = env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai";
  const model = env.LLM_MODEL || "gemini-2.0-flash";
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
            "You are an English copy editor. Rewrite the sentence you are given so it is grammatical and natural. Keep the writer's meaning, tone and length. Answer with the rewritten sentence only, no commentary, no quotes.",
        },
        { role: "user", content: text },
      ],
    }),
  });
  if (!llmResponse.ok) return json({ error: "rewrite_failed" }, 502);
  const data = await llmResponse.json();
  const rewrite = data?.choices?.[0]?.message?.content?.trim();
  if (!rewrite) return json({ error: "rewrite_failed" }, 502);
  await incrementUsed(env, user.id);
  return json({ rewrite, remaining: remaining - 1, rewrites_monthly: plan.rewrites_monthly });
}

async function handlePay(request, env, path) {
  if (path === "/api/pay/plan") {
    const user = await userForSession(env, request);
    if (!user) {
      const free = await planFor(env, "free");
      return json(planState(free ?? { tier: "free", label: "Free", price_usd: 0, period: "month", rewrites_monthly: 0, max_check_chars: 3000 }, 0));
    }
    const plan = await planFor(env, user.tier);
    if (!plan) return json({ error: "unknown_tier" }, 500);
    return json(planState(plan, await monthUsed(env, user.id)));
  }
  if (path === "/api/pay/checkout") {
    const user = await userForSession(env, request);
    if (!user) return json({ error: "signed_out" }, 401);
    const tier = new URL(request.url).searchParams.get("plan") ?? "";
    const plan = await planFor(env, tier);
    if (!plan || plan.price_usd <= 0) return json({ error: "unknown_plan" }, 404);
    if (!env.PAYMENT_API_KEY) {
      return json({ error: "checkout_unavailable", detail: "merchant keys not connected yet" }, 503);
    }
    return json({ error: "checkout_unavailable", detail: "payment provider integration not live yet" }, 503);
  }
  if (path === "/api/pay/portal") {
    const user = await userForSession(env, request);
    if (!user) return json({ error: "signed_out" }, 401);
    return json({ error: "portal_unavailable", detail: "payment provider integration not live yet" }, 503);
  }
  if (path === "/api/pay/return") {
    return redirect("/pricing/?checkout=return");
  }
  if (path === "/api/pay/webhook") {
    if (!env.PAYMENT_WEBHOOK_SECRET) {
      return json({ error: "webhook_unconfigured" }, 503);
    }
    return json({ error: "webhook_unavailable", detail: "payment provider integration not live yet" }, 503);
  }
  return null;
}

export async function handleApi(request, env) {
  const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/api";
  try {
    if (path === "/api/contact" || path === "/api/_site/contact") {
      return await handleContact(request, env);
    }
    if (path === "/api/_site/events") {
      if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
      return json({ ok: true });
    }
    if (path.startsWith("/api/auth/")) {
      const auth = await handleAuth(request, env, path);
      if (auth) return auth;
    }
    if (path === "/api/rewrite") {
      return await handleRewrite(request, env);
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
