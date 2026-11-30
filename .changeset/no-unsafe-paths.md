---
"@krizaka/ui-builder": patch
---

Security: `setDeep` refuses `__proto__`, `constructor` and `prototype` path segments and `getDeep` never reads them; ids come from `crypto.randomUUID()` (the unused vendored uuid code is removed); the nested read-only matcher escapes names with a full regex escaper.
