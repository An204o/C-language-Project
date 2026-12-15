#ifndef GUARD_H
#define GUARD_H

#include <stddef.h>

typedef enum { VERDICT_ALLOW = 0, VERDICT_REVIEW = 1, VERDICT_BLOCK = 2 } verdict_t;

#define GUARD_MAX_FINDINGS 32

typedef struct {
    const char *id;       /* stable rule id, e.g. "PI-001" */
    const char *category; /* "prompt-injection", "jailbreak", "exfiltration", "obfuscation", "secret" */
    int weight;           /* contribution to the risk score */
} finding_t;

typedef struct {
    int score;                            /* 0..100 */
    verdict_t verdict;
    size_t count;
    finding_t findings[GUARD_MAX_FINDINGS];
} guard_result_t;

/* Scan untrusted text (user prompt, retrieved document, tool output).
 * Returns 0 on success, -1 on invalid arguments or allocation failure. */
int guard_scan(const char *text, size_t len, guard_result_t *out);

/* Replace detected secrets (cloud keys, tokens, private-key headers) with
 * [REDACTED]. Returns a malloc'd NUL-terminated string the caller must free(),
 * or NULL on failure. */
char *guard_redact(const char *text, size_t len);

const char *guard_verdict_name(verdict_t v);

#endif
