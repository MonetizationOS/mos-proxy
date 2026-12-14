---
"@monetizationos/proxy": minor
---

Requests under `<mosNamespacesPrefix><appId>/endpoints/` now reach the endpoints an app installed, which live in the app's namespace. `mosNamespacesPrefix` defaults to `/mos-namespaces/`. Requests under `mosEndpointsPrefix` still reach the default namespace.
