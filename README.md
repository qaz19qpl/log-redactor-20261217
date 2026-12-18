# Fastest Log Secret Redactor: Mask PII & Keys

![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/qaz19qpl/log-redactor-20261217/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/qaz19qpl/log-redactor-20261217/reward.svg)

Entry for the [make.fun bounty](https://make.fun/c/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f): scrub API keys, email addresses and 16-digit card numbers from a log, byte-for-byte otherwise, in the least CPU time.

## Description

`main.ts` (Node.js 22, standard library only) reads the one file in `/input` (`<id>.in`) and writes the sanitized log to `/output/<id>.out`. It replaces, in this exact order: API keys with `[KEY]`, email addresses with `[EMAIL]`, and card numbers with `[CARD]`, leaving every other byte untouched.

The key and card passes use the brief's regular expressions. The email expression is by far the slowest on log text, so emails are instead found by scanning for `@` and expanding around it, reproducing the expression's leftmost, greedy matches exactly. The file is processed as latin1, so non-ASCII bytes pass through unchanged and the output is byte-exact.

## Run

```sh
node main.ts
```

Reads `/input/<id>.in`, writes `/output/<id>.out` (the directories can be overridden with `MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR`).

referral_code: mq95vk6b
