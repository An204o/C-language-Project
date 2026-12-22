# Market & audience research (Dec 2026)

Method: web searches only. Sources are a mix of academic papers, review aggregators and SEO blogs, so treat figures as directional, not authoritative.

## 1. What users dislike about current AI assistants
| Pain point | Evidence | Design response in Reflex |
|---|---|---|
| Hallucinations / confident errors (top complaint) | [G2 review analysis](https://learn.g2.com/ai-chatbot); [cross-platform user-risk study](https://arxiv.org/html/2509.08912v1); [Comsoc summary](https://techblog.comsoc.org/tag/clause-chatbot/) | Critique/revise loop, judge score, visible confidence + "not sure" flag, citations in RAG mode |
| Privacy worries about what the bot knows | [F-Secure consumer survey, Apr 2026](https://www.f-secure.com/en/partners/illuminate-research/consumer-ai-survey-april-2026) | Local-first (Ollama), memory inspector, delete/export, no hidden memory |
| Weak or opaque memory | [OpenAI community thread](https://community.openai.com/t/gpt-6-reliability-problems-confident-misinformation-memory-failures-and-loss-of-trust/1410806); [Engadget](https://www.engadget.com/2321242/chatgpt-biggest-limitations/?zsource=aol) | Transparent, user-editable lessons memory |
| Black-box behavior, no way to see why | general theme across above | Per-run thinking trace and draft-vs-final diff |

## 2. Competitors (what exists, where the gap is)
- **ChatGPT**: broadest all-rounder; opaque memory. **Claude**: strong writing/long context, slower. **Gemini**: Google Workspace integration. **Perplexity**: research with citations, weaker on generation/reasoning ([comparison](https://dev.to/2gelbuy/best-ai-assistants-in-2026-top-5-compared-22a5), [eWeek](https://www.eweek.com/news/ai-chatbot-cheat-sheet-overview/)). Caveat: several comparison pages looked low quality or contradicted each other.
- **Agent-memory frameworks**: Reflexion (episodic post-mortems, no cross-session transfer), Mem0 (fact memory layer), Letta (agents that edit their own memory/prompts) ([survey](https://arxiv.org/pdf/2603.07670), [Letta-based study](https://arxiv.org/pdf/2608.18066)).
- **Gap**: big assistants are black boxes; frameworks are libraries with no user-facing product. Nobody pairs a *visible, auditable* self-improvement loop with *measured* before/after results in a polished UI.

## 3. Important risk found
Reflective memory can entrench errors, and one 2026 study found self-improvement does not consistently help ([source](https://arxiv.org/pdf/2608.18066), [memory risk](https://arxiv.org/pdf/2603.07670)). So Reflex must: require each lesson to cite its source run, keep a rollback, and publish eval results honestly, including cases where it does not improve. That honesty is also the differentiator.

## 4. Who the audience is: recruiters and hiring managers
They scan a portfolio in roughly 6-7 seconds ([guide](https://www.upskillist.com/blog/10-ai-portfolio-examples-impress-recruiters/)). They favor finished, deployed projects with tests, evals, trade-off write-ups, a clear README, and cost/latency awareness over tutorial clones ([Miami career center](https://customcareer.miami.edu/blog/2026/10/15/what-ai-companies-actually-look-for-when-hiring-software-engineers/), [datatalks](https://datatalks.club/wiki/ai-engineering-portfolio-projects)). Source quality here is mostly career blogs.

## 5. Plan changes
1. Lead the landing page with one claim: "An assistant that shows its work and proves it improved."
2. Make **trust** the theme (hallucination + privacy + memory), not feature count. The 25 features are grouped under Verify, Remember, Control.
3. Add: lesson provenance (cites source run), lesson rollback, an eval page that reports regressions, and a competitor comparison table in the README.
4. Keep the README short and metric-first, with a 6-second hero: demo GIF, score chart, one-line architecture.
5. Deploy it live, because finished beats ambitious.
