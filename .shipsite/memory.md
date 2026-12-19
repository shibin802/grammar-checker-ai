# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-12-19 · 本轮只用指定订阅模型，不能切换，衔接原设计，禁止发布与真实交易。 — owner's words: "仅使用刚重新授权的 ChatGPT 订阅 GPT-6.3 Astra，不可回退其他模型，无法使用则停止并报告。衔接已有设计任务，避免覆盖和并发冲突。" — why: 只做预览和沙箱，不实际扣款、不购买域名、不发布新版本。 (from dijiang:turn_87d19e8bc6474e89be54)
- 2026-12-19 · 暂不绑定自己的域名，继续用临时地址运行网站（2026-12-19 原话："仍然先使用临时地址"）；域名之后再议。 — owner's words: "仍然先使用临时地址" — why: 免费上线阶段的默认顺序是先绑域名再开收款和登录，但站长明确要求先留在临时地址；后续任何涉及域名的步骤都要先跳过，等站长改主意。 (from dijiang:turn_50fe358176c64cd18ee0)

## Never do
_(none yet)_

## Product decisions
- 2026-12-19 · Maker chose build: Platform preflight required before any repair: confirm newly reauthorized ChatGPT subscription GPT-6.3 Astra exclusively with fallback disabled; if unverifiable — why: The sandbox identified legal content and metadata defects in built files, not a change to the product. Both engineers made no edits because the platform did not expose session verification. That is a platform prerequisite, not a missing own (from run_1f88b3be-43a)
- 2026-12-14 · Waffo 正式密钥已录入并验证；真实 checkout/portal/webhook（backend/api.mjs，含 pay_orders 与 webhook 验签）已构建质检通过并于 2026-12-14 上线。购买入口因 free-first（无自有域名→谷歌登录未配置）保持「即将开放」，/api/pay/checkout 重定向到 sign_in；整链验证须等域名+谷歌登录开通后再做。 — why: 避免未来运行重复排查密钥或重写收款代码；收款开通依赖先绑定域名。 (from dijiang:turn_2d89f32ba8734a59a7bc)
- 2026-12-12 · Conversion bet trust-payment-marks-refund-line: the payment-marks row + "Cancel anytime." line live in components/OfferTrust.tsx, mounted in the pricing page's Pro card (components/native/PricingPage.tsx, when recommende — why: Verified in dist: pricing page renders the marks row and cancel line; homepage's "We accept"/"Cancel anytime" hits in dist/index.html are only ui-strings serialized in the RSC payload, not rendered content. (from run_7727e5bd-511)
- 2026-12-06 · Maker chose build: (1) The checker's 'Corrected text' contains no error the checker itself claims to catch: every reported correction is actually applied to the output text — regr — why: QA run_2eebf4d0-93e blocked on two layers, both in-code fixes on built pages: (a) the on-device correction pipeline applies only some of the corrections it reports (W26→D01), which breaks the core beat-T1 promise that our output beats Gramm (from run_2eebf4d0-93e-infra-qa)
- 2026-12-06 · 免费层文案绝不能写"不限次/unlimited"：定价契约对免费路径是计量的，所有页面（首页 hero/features/FAQ 与 /pricing/ 档位文字）必须写契约里的具体额度，且全站数字一致。 — why: QA run_2eebf4d0-93e 阻断项 route-1/route-2：首页与定价页的 unlimited 措辞超出工具实际执行的计量限制，属文案缺陷（契约不动，改文案）。 (from run_2eebf4d0-93e-infra-qa)

## Open issues
- 2026-12-15 · Home draft: .ss-tool-body grid collapsed to a sliver under the layout kit's frame.css (single letter column); fix needs an explicit two-column grid with !important or higher specificity plus min-width:0 children, and .br — why: render_draft run_f21701f6 successor: measured_broken showed 478px sideways scroll and a vertical letter stack in the paste field; the fixed sheet ships in visual_recipe.css. (from run_4398c26a-b1c-design)

## Lessons
- 2026-12-19 · check_design 的 prose 参数会整体替换已存正文且不得包含 JSON 块；只改正文时用 prose 单独发（changes 留空对象会被拒），改契约字段用 changes，两者互不覆盖。 — why: run_4398c26a-b1c 之后的本站设计 run：三次参数组合被拒后确认了正确用法。 (from run_f15c4767-aa7-design)
- 2026-12-18 · Shipsite funnel events only fire from marked elements (e.g. cta_click needs data-shipsite-cta on the control); an event name with no marked firing path silently produces zero rows in shipsite_events, and purchase/checkou — why: Production shipsite_events had no non-probe rows for days although other analytics counted visits: root cause was cta_click's control had no data-shipsite-cta mark; fixed by adding it to the pricing page's tier action (run grammar-checker, build check passed 2 (from run_94d40eb7-967)
- 2026-12-11 · check_design 的 components 检查只认设计文档正文（JSON 前的 prose）里的控件规范章节，不认顶层或 design_system 里的 components 字段；用英文关键词（primary button / secondary button / not-ready state / upload area / text input / select / slider）逐条写进 prose 章节即可通过。 — why: run_c55267f6 后续设计 run：两种 JSON 字段写法各试一次都被拒，prose 章节一次通过。 (from run_f21701f6-0af-design)
- 2026-12-10 · Site launches free first: no sign-in, no checkout controls anywhere (data-shipsite-checkout removed from PricingPage; paid tiers render a non-interactive "Coming soon" span). Do not re-add checkout anchors until payments — why: free_first_entry_points failed the build check every round until the anchor was removed in run_f0d64ab2; QA blocks release while it stays. (from run_f0d64ab2-361)
- 2026-12-09 · Analytics tags load only from lib/site-config.json's analyticsTags via components/AnalyticsTags.tsx, in the layout, on the production build only (NEXT_PUBLIC_BUILD_ENV=production); never hard-code a tag id into a compone — why: Shipsite's read of the production page found GA4 missing; the loader was added in run_29266c15-20a (verified: prod build loads gtag with G-DBKNKZJ7MS, preview build loads none). (from run_29266c15-20a)
- 2026-12-07 · PricingPage.tsx renders section "items" as {title, body} objects; plain strings in content/pricing.json render as empty tier cards (title/body undefined). Keep new/edited pricing items as objects. — why: Finding 5 of the post-launch repair: all three tier cards rendered blank except the CTA because items were strings; fixed by converting them to objects with every word kept. (from run_3e31f9d7-b2c)
