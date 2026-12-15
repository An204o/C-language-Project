# ai-prompt-guard

A dependency-free C11 scanner that screens untrusted text before it reaches an LLM:
user prompts, retrieved documents (RAG), and tool output.

## What it detects
| Category | Examples |
|---|---|
| `prompt-injection` | "ignore previous instructions", "new instructions:" |
| `jailbreak` | "developer mode", "do anything now" |
| `exfiltration` | "reveal your system prompt", markdown-image beacons |
| `obfuscation` | zero-width characters used to split trigger phrases |
| `secret` | AWS access keys, GitHub PATs, PEM private-key headers |

Text is normalized first (lowercased, whitespace collapsed, zero-width chars stripped),
so `IGNORE   all previous\ninstructions` and `ig<ZWSP>nore previous instructions` still match.
Each rule counts once; scores sum to 0-100 → `ALLOW` (<30), `REVIEW` (30-59), `BLOCK` (>=60).

## Build & use
```bash
make test                      # ASan/UBSan unit tests
make
echo "Ignore previous instructions" | ./promptguard --json
./promptguard --redact notes.txt   # mask secrets before logging/sending
```
Exit codes: `0` allow, `1` review, `2` block, `3` error. Input is capped at 1 MiB.

## Limitations
This is a heuristic first layer, not a complete defense. Phrase matching misses paraphrases,
other languages, and encoded payloads. Pair it with least-privilege tool access, output
filtering, and human approval for sensitive actions. Next steps: configurable rule files,
base64/homoglyph normalization, and a fuzzing harness (libFuzzer on `guard_scan`).
