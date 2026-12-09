---
"@monetizationos/proxy": patch
---

The anonymous session cookie the proxy sets for a new visitor now expires after a year and is `Secure` and `SameSite=Lax`. It used to have no expiry, so how long it lasted depended on whether the browser restored its session.
