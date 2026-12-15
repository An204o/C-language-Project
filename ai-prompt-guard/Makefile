CC      ?= cc
CFLAGS  ?= -std=c11 -O2 -Wall -Wextra -Wpedantic -Wshadow -Wconversion -D_FORTIFY_SOURCE=2 -fstack-protector-strong

all: promptguard

promptguard: main.c guard.c guard.h
	$(CC) $(CFLAGS) -o $@ main.c guard.c

test: tests/test_guard
	./tests/test_guard

tests/test_guard: tests/test_guard.c guard.c guard.h
	$(CC) $(CFLAGS) -fsanitize=address,undefined -o $@ tests/test_guard.c guard.c

clean:
	rm -f promptguard tests/test_guard

.PHONY: all test clean
