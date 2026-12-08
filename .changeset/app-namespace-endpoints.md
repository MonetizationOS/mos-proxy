---
"@monetizationos/proxy": minor
---

Requests under `<mosEndpointsPrefix>namespaces/<appId>/` now reach the endpoints an app installed, which live in the app's namespace. Every other path under the prefix still reaches the default namespace.
