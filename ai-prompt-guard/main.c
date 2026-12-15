#include "guard.h"

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_INPUT (1u << 20) /* 1 MiB cap on untrusted input */

static char *read_all(FILE *f, size_t *len) {
    char *buf = malloc(MAX_INPUT + 1);
    if (!buf) return NULL;
    *len = fread(buf, 1, MAX_INPUT, f);
    buf[*len] = '\0';
    return buf;
}

static void usage(const char *prog) {
    fprintf(stderr, "usage: %s [--json] [--redact] [file]\n"
                    "  Scans stdin (or file) for prompt injection, jailbreaks and leaked secrets.\n"
                    "  Exit codes: 0 allow, 1 review, 2 block, 3 error.\n", prog);
}

int main(int argc, char **argv) {
    int json = 0, redact = 0;
    const char *path = NULL;
    for (int i = 1; i < argc; i++) {
        if (!strcmp(argv[i], "--json")) json = 1;
        else if (!strcmp(argv[i], "--redact")) redact = 1;
        else if (argv[i][0] == '-') { usage(argv[0]); return 3; }
        else path = argv[i];
    }

    FILE *f = path ? fopen(path, "rb") : stdin;
    if (!f) { perror("open"); return 3; }
    size_t len;
    char *text = read_all(f, &len);
    if (path) fclose(f);
    if (!text) { fputs("out of memory\n", stderr); return 3; }

    guard_result_t r;
    if (guard_scan(text, len, &r) != 0) { fputs("scan failed\n", stderr); free(text); return 3; }

    if (redact) {
        char *clean = guard_redact(text, len);
        if (!clean) { free(text); return 3; }
        fputs(clean, stdout);
        free(clean);
    } else if (json) {
        printf("{\"score\":%d,\"verdict\":\"%s\",\"findings\":[", r.score, guard_verdict_name(r.verdict));
        for (size_t i = 0; i < r.count; i++)
            printf("%s{\"id\":\"%s\",\"category\":\"%s\",\"weight\":%d}", i ? "," : "",
                   r.findings[i].id, r.findings[i].category, r.findings[i].weight);
        puts("]}");
    } else {
        printf("verdict: %s (score %d/100)\n", guard_verdict_name(r.verdict), r.score);
        for (size_t i = 0; i < r.count; i++)
            printf("  [%s] %-16s +%d\n", r.findings[i].id, r.findings[i].category, r.findings[i].weight);
    }
    free(text);
    return (int)r.verdict;
}
