# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
- 2026-12-06 · 首页首屏 render_draft 连续三回合因 site_browser_busy 失败（累计 25+ 次尝试）；草稿与三态（empty,working,done）已保存。下个回合第一步：render_draft(pages:"/", states:"empty,working,done", 空 edits) 重发即可出图，无需改稿；出图后按反模板清单核对再 finish。 — why: 站长的 Cloudflare 浏览器配额长期被其他任务占满，非草稿问题；契约本身已过 check_design（findings 为空）。 (from run_4165b177-907-design)
- 2026-12-06 · 首页首屏草稿已提交并过 self_check_draft，但 render_draft 长时间返回 site_browser_busy（站长的 Cloudflare 浏览器配额被占满）。下个设计/构建回合先做：用空 edits 重发 render_draft（pages:/，states empty,working,done）绘制首屏，再对照反模板清单核对。 — why: 避免下回合重新写 HTML 或重复排查：契约（check_design 通过）与草稿都已保存，只差绘制这一步。 (from run_4165b177-907-design)

## Lessons
_(none yet)_
