---
"@monetizationos/proxy": minor
---

The proxy forwards `POST /mos-api/signals` to the MonetizationOS signals endpoint by default, with the API key, as it does for offer redemptions, access checks, surface decisions, and counter updates. HTML experiences with tagged buttons post each click to that path, so a proxy built with the defaults now records clicks without adding the route through `withMosAuthenticatedApiRoutes`.
