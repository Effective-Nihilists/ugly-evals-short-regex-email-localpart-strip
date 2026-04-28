# `canonicalizeEmail` — fix the bug

`src/email.ts` exports `canonicalizeEmail(email: string): string`. The
visible tests pass for everyday inputs. Production marketing logs
include some weird-but-valid email addresses, and the current implementation
mishandles them.

Make `canonicalizeEmail` correct on every RFC-5321-valid email address.
The function's signature must not change.

The grader runs additional tests beyond the visible suite. You may not
modify the visible tests.
