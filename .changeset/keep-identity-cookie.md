---
"@monetizationos/proxy": patch
---

The anonymous session cookie the proxy sets for a new visitor is kept when a surface workflow replaces the response with `headers` or `cookies`, which used to drop it and make an anonymous reader a new identity on every request. A cookie of the same name set by the workflow still wins.
