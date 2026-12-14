# @monetizationos/proxy

## 1.13.0

### Minor Changes

- [#60](https://github.com/MonetizationOS/mos-proxy/pull/60) [`863794f`](https://github.com/MonetizationOS/mos-proxy/commit/863794f26892d51f5791f54eb6da24f828c9356d) Thanks [@callumjenkins](https://github.com/callumjenkins)! - The proxy forwards `POST /mos-api/signals` to the MonetizationOS signals endpoint by default, with the API key, as it does for offer redemptions, access checks, surface decisions, and counter updates. HTML experiences with tagged buttons post each click to that path, so a proxy built with the defaults now records clicks without adding the route through `withMosAuthenticatedApiRoutes`.

## 1.12.0

### Minor Changes

- [#57](https://github.com/MonetizationOS/mos-proxy/pull/57) [`66198c5`](https://github.com/MonetizationOS/mos-proxy/commit/66198c5ac7f24187846a4cd97a74d13e6ece4037) Thanks [@benney](https://github.com/benney)! - Requests under `<mosNamespacesPrefix><appId>/endpoints/` now reach the endpoints an app installed, which live in the app's namespace. `mosNamespacesPrefix` defaults to `/mos-namespaces/`. Requests under `mosEndpointsPrefix` still reach the default namespace.

### Patch Changes

- [#58](https://github.com/MonetizationOS/mos-proxy/pull/58) [`7890b43`](https://github.com/MonetizationOS/mos-proxy/commit/7890b43706cbdb4522f647e6c0c861f303368775) Thanks [@benney](https://github.com/benney)! - The anonymous session cookie the proxy sets for a new visitor now expires after a year and is `Secure` and `SameSite=Lax`. It used to have no expiry, so how long it lasted depended on whether the browser restored its session.

## 1.11.2

### Patch Changes

- [#55](https://github.com/MonetizationOS/mos-proxy/pull/55) [`a8ad437`](https://github.com/MonetizationOS/mos-proxy/commit/a8ad43790c5ec6d3466d59f92e0a5ba5986d74d1) Thanks [@benney](https://github.com/benney)! - The anonymous session cookie the proxy sets for a new visitor is kept when a surface workflow replaces the response with `headers` or `cookies`, which used to drop it and make an anonymous reader a new identity on every request. A cookie of the same name set by the workflow still wins.

## 1.11.1

### Patch Changes

- [#52](https://github.com/MonetizationOS/mos-proxy/pull/52) [`94ee67d`](https://github.com/MonetizationOS/mos-proxy/commit/94ee67dc42a0d55d5bc21fea7a561613f39d57d6) Thanks [@benney](https://github.com/benney)! - Range requests for HTML pages now get the whole page. When the origin answers a range request with part of an HTML page, the proxy fetches the page again without `Range` or `If-Range` and runs it through the HTML pipeline as usual. A request for several ranges is sent to the origin without them, so the whole resource is returned, and single ranges of other content are passed through as before. `Range` and `If-Range` are no longer sent to the origin for requests other than GET and HEAD, `Accept-Ranges` and `Content-Range` are removed from HTML responses, and an HTML `Content-Type` is matched whatever its case.

  Thanks to [kta1kri](https://github.com/kta1kri) for the report.

## 1.11.0

### Minor Changes

- [#49](https://github.com/MonetizationOS/mos-proxy/pull/49) [`abec149`](https://github.com/MonetizationOS/mos-proxy/commit/abec149113daf0c596d8488b48ba8bb37d3af0f3) Thanks [@benney](https://github.com/benney)! - The surface decision request goes out once the page head has been read, instead of after the whole origin page. Page metadata is read up to `<body>`, or about the first 1 MB when the page has none, so `<meta>` tags in the body are no longer sent as resource metadata. This also applies to the exported `parsePageMetadata`. Link rewriting now streams the body instead of buffering it; output is unchanged. Cancelling the response, or a workflow body replacing the page, now cancels the origin.

## 1.10.0

### Minor Changes

- [#48](https://github.com/MonetizationOS/mos-proxy/pull/48) [`a31d0d7`](https://github.com/MonetizationOS/mos-proxy/commit/a31d0d792be4df8b9542de766cf177b137ea581d) Thanks [@benney](https://github.com/benney)! - A range's container nested in another of its containers is now cut by its own range. The outer container's cut goes around it and ignores the markers inside it, and keeps what holds it. Previously only the outermost container was cut. A nested container deeper than a direct child of the outer container's cut is cut element by element.

  More pages are cut in one pass instead of element by element: a nested start marker on a page with several range components or nested containers, a container left without its end tag when no cut needs its end, a self-closing container, and an element that is both a container and a marker.

### Patch Changes

- [#48](https://github.com/MonetizationOS/mos-proxy/pull/48) [`a31d0d7`](https://github.com/MonetizationOS/mos-proxy/commit/a31d0d792be4df8b9542de766cf177b137ea581d) Thanks [@benney](https://github.com/benney)! - Fix range replacement cut element by element when the containers or markers of several range components share elements. Only the last end tag callback registered on an element runs, so one range's callback dropped another's, and every later container of that range was cut from the wrong markers. Range handlers now share one end tag callback per element.

  A start or end marker removed by a component registered ahead of the range now marks the cut element by element too, as it already did in one pass.

## 1.9.0

### Minor Changes

- [#43](https://github.com/MonetizationOS/mos-proxy/pull/43) [`f440059`](https://github.com/MonetizationOS/mos-proxy/commit/f440059bd2a09a3b0e67261aa10bcfb51d450133) Thanks [@benney](https://github.com/benney)! - Range replacement cuts the range with one callback instead of one per element when the start and end markers are direct children of the container. Other pages are cut element by element as before. `RewriterElement` now requires `removeAndKeepContent`, which lol-html and `HTMLRewriter` elements already implement. A page with a range is now buffered before it is rewritten, and HTML comments inside the cut range are removed with it.

- [#45](https://github.com/MonetizationOS/mos-proxy/pull/45) [`74e9663`](https://github.com/MonetizationOS/mos-proxy/commit/74e96637385b01ea45e87338a52781b201eb4160) Thanks [@benney](https://github.com/benney)! - More pages use the one-callback range cut. Content other components insert inside the range is removed with it, whatever the component order, and a marker removed by another component still marks where the range starts or ends. A container holding raw text, such as `textarea` or `script`, is left alone, and only the outermost of nested containers is cut. Selector lists, several range components in one decision, and other content on the range component all use the one-callback path. Selector lists also apply per part when cutting element by element. A start marker nested inside its container now uses the one-callback path too, when its range is the only one in the decision.

## 1.8.1

### Patch Changes

- [#42](https://github.com/MonetizationOS/mos-proxy/pull/42) [`6d1d24f`](https://github.com/MonetizationOS/mos-proxy/commit/6d1d24fc4a40df2f3b5e437bea38330fce0461db) Thanks [@benney](https://github.com/benney)! - Range replacement fixes:

  - Uses less CPU on pages with many void elements (`img`, `br`, `meta`, ...). Output is unchanged.
  - A range container with no end tag (`img`, or a self-closing SVG element such as `<path/>`) is left as it is instead of failing the whole page transform.
  - A range starts at the first start marker, so a start marker nested inside it no longer inserts the replacement a second time.
  - A range applies to the outermost matching container. A container nested inside another one is part of the outer container's cut.

## 1.8.0

### Minor Changes

- [#40](https://github.com/MonetizationOS/mos-proxy/pull/40) [`8b696fa`](https://github.com/MonetizationOS/mos-proxy/commit/8b696fada774f319200b573a336a20b8d2da0a1c) Thanks [@benney](https://github.com/benney)! - Origin requests carry the viewer's host and protocol as `X-Forwarded-Host` and `X-Forwarded-Proto`, so origins can build URLs on the public domain. `originRequestHeaders` can override either.

## 1.7.0

### Minor Changes

- [#37](https://github.com/MonetizationOS/mos-proxy/pull/37) [`eb958ab`](https://github.com/MonetizationOS/mos-proxy/commit/eb958abbf70d96e5c79352702c8aa817fe87ddaa) Thanks [@benney](https://github.com/benney)! - Export `applyComponentBehaviors` and `parsePageMetadata`, which run the proxy's HTML stages on a page held outside the pipeline.

## 1.6.0

### Minor Changes

- [#34](https://github.com/MonetizationOS/mos-proxy/pull/34) [`89b4faa`](https://github.com/MonetizationOS/mos-proxy/commit/89b4faa3917e8b37de8162c8eb434c93dbf34ae6) Thanks [@JFL110](https://github.com/JFL110)! - Forward permission-downgraded API key to mos-api/ and mos-endpoints/ paths, and add support for identity details for custom endpoints, to be consumed by MOS in the future.

## 1.5.3

### Patch Changes

- [#32](https://github.com/MonetizationOS/mos-proxy/pull/32) [`b3dd7ab`](https://github.com/MonetizationOS/mos-proxy/commit/b3dd7ab07039f425a42f5ef027308742c250d012) Thanks [@jayfeng0625](https://github.com/jayfeng0625)! - Publish an ESM build Node resolves without a bundler. The emitted JavaScript and type declarations previously carried extensionless relative specifiers, so importing the package from plain Node failed with `ERR_UNSUPPORTED_DIR_IMPORT` and a consumer on `moduleResolution: NodeNext` could not resolve its types. Self-hosted Node integrations no longer need a build step.

## 1.5.2

### Patch Changes

- [#30](https://github.com/MonetizationOS/mos-proxy/pull/30) [`9a48c30`](https://github.com/MonetizationOS/mos-proxy/commit/9a48c302d3f6a0a6f70f7b0023666cd8e5166597) Thanks [@filipe-boleto](https://github.com/filipe-boleto)! - Add `MOSProxyBuilder.withClientIP((request) => ...)` so each CDN runtime supplies the end-user IP for MOS API requests as `http.clientIP`. Applies to surface-decisions and authenticated `/mos-api/*` routes.

## 1.5.1

### Patch Changes

- [#28](https://github.com/MonetizationOS/mos-proxy/pull/28) [`0e51435`](https://github.com/MonetizationOS/mos-proxy/commit/0e514356c611114f48abacb3c95529b7cb1a5eea) Thanks [@filipe-boleto](https://github.com/filipe-boleto)! - Include Referer header in authenticated API (`/mos-api/*`) http payload, matching surface-decisions behavior since 1.4.2.

## 1.5.0

### Minor Changes

- [#26](https://github.com/MonetizationOS/mos-proxy/pull/26) [`df57fdf`](https://github.com/MonetizationOS/mos-proxy/commit/df57fdf9b4520dcbd52c16b3542a7102fcdf3faf) Thanks [@benney](https://github.com/benney)! - `MOSProxyBuilder.withConfig` now accepts either a static config object or a `ConfigFactory` function `(request) => MOSConfigInput` that computes a full config per request — so one deployment can front multiple brands. Ships a `hostPathMatcher` helper (most-specific-wins, exact hostname, segment-boundary path prefix) returning full configs; dynamic clients can back the factory with a KV lookup.

  The factory returns a complete config (the caller merges shared fields with per-brand values), so there is no base to fall open to. Normalized configs are memoized in a content-keyed cache (`withConfigCacheSize`, default 256) so each distinct config compiles + warns once. On failure (the factory throws or its config can't normalize) resolution fails over: `withUnresolvedConfigHandler` runs first (return a `Response` to fail closed), then the last-known-good config for the request's _host_ is served (never another host's), and if neither is available the new `ConfigUnresolvableError` propagates.

## 1.4.3

### Patch Changes

- [#24](https://github.com/MonetizationOS/mos-proxy/pull/24) [`4f85379`](https://github.com/MonetizationOS/mos-proxy/commit/4f85379558014fd696856f0039d6b81c3df65799) Thanks [@filipe-boleto](https://github.com/filipe-boleto)! - Add `surfaceDecisionsCookies` config to forward selected request cookies in the surface-decisions `http` payload.

  Configure comma-separated regex patterns (same style as `surfaceDecisionsIgnorePaths`) to match cookie names. Matching cookies from the incoming `Cookie` header and the origin `Set-Cookie` headers are sent as `http.cookies`. Origin values win when the same name appears in both. When unset or when no cookies match, `http.cookies` is omitted.

## 1.4.2

### Patch Changes

- [#22](https://github.com/MonetizationOS/mos-proxy/pull/22) [`42706a0`](https://github.com/MonetizationOS/mos-proxy/commit/42706a0491177b13a100555e3ee66a693fb1a28c) Thanks [@filipe-boleto](https://github.com/filipe-boleto)! - Include Referer header in surface decisions http payload

## 1.4.1

### Patch Changes

- [#20](https://github.com/MonetizationOS/mos-proxy/pull/20) [`029cb36`](https://github.com/MonetizationOS/mos-proxy/commit/029cb367889e89d9d20808cc71b5732b7c47ce44) Thanks [@JFL110](https://github.com/JFL110)! - Fix identity handling for authenticated APIs

## 1.4.0

### Minor Changes

- [#18](https://github.com/MonetizationOS/mos-proxy/pull/18) [`e5cbd90`](https://github.com/MonetizationOS/mos-proxy/commit/e5cbd909d037bc12dcbc500f4e404e573406cb53) Thanks [@benney](https://github.com/benney)! - Add `ResourceProvider` adapter for overriding the resource object sent to the
  surface-decisions API.

  Register via `MOSProxyBuilder.withResourceProvider(provider)` to supply extra
  per-request resource fields. The proxy derives defaults (`{ id: pathname, meta:
pageMetadata }`) and shallow-merges the provider's output over them, so return
  only the keys you want to add or override — `id`/`meta` are preserved unless you
  set them. Merging is shallow, matching `ClientMetadataProvider`.

  New public exports: `ResourceProvider` and `Resource`.

  With no provider configured, behaviour is identical to previous versions.

## 1.3.0

### Minor Changes

- [#15](https://github.com/MonetizationOS/mos-proxy/pull/15) [`8e1bc0a`](https://github.com/MonetizationOS/mos-proxy/commit/8e1bc0a6e5eb88117cf3758319d0a24003295b9a) Thanks [@JFL110](https://github.com/JFL110)! - Add ability to call MonetizationOS API endpoints with forwarded identity

## 1.2.0

### Minor Changes

- [#13](https://github.com/MonetizationOS/mos-proxy/pull/13) [`0dd3dcb`](https://github.com/MonetizationOS/mos-proxy/commit/0dd3dcb94409823a1540a925cf2926705ce194c4) Thanks [@benney](https://github.com/benney)! - Add `IdentityProvider` adapter for overriding identity provision (MD-1820).

  Register via `MOSProxyBuilder.withIdentityProvider(provider)` to override the
  default cookie-based identity resolution and/or the anonymous-session cookie
  write-back. Both `resolve` and `persist` are independently optional; omitted
  methods use the built-in defaults so consumers can swap just one side. A
  throwing `resolve` skips surface decisions and returns the origin response;
  a throwing `persist` keeps the pre-persist response.

  New public exports: `IdentityProvider`, `Identity`, `ResolveIdentityArgs`,
  `PersistIdentityArgs`, `getExistingCookies`, `buildIdentity`,
  `defaultResolveIdentity`, `defaultPersistIdentity`, and `MOSConfig` (the
  normalized config type, previously internal).

  With no provider configured, behaviour is identical to previous versions.

## 1.1.0

### Minor Changes

- [#12](https://github.com/MonetizationOS/mos-proxy/pull/12) [`10d3220`](https://github.com/MonetizationOS/mos-proxy/commit/10d322019b6cf0ee995bcda549b6536fbc701e9c) Thanks [@filipe-boleto](https://github.com/filipe-boleto)! - Add `createAnonymousIdentifierFallback` config option for JWT surface-decision requests.

  When enabled (the default), JWT identity payloads include `createAnonymousIdentifierFallback: true`
  so MonetizationOS can mint an anonymous identifier if JWT authentication fails. Set
  `createAnonymousIdentifierFallback: false` to opt out.

## 1.0.3

### Patch Changes

- [#7](https://github.com/MonetizationOS/mos-proxy/pull/7) [`5af7b90`](https://github.com/MonetizationOS/mos-proxy/commit/5af7b9089737209640f8de74591189882e5ae186) Thanks [@benney](https://github.com/benney)! - Link rewriting improvements via compiled regex reuse

## 1.0.2

### Patch Changes

- [#6](https://github.com/MonetizationOS/mos-proxy/pull/6) [`b010a7d`](https://github.com/MonetizationOS/mos-proxy/commit/b010a7de017ae7b9542df5ed4c72a2dc6bb51904) Thanks [@benney](https://github.com/benney)! - Add client runtime information to MOS proxy requests

## 1.0.1

### Patch Changes

- [#4](https://github.com/MonetizationOS/mos-proxy/pull/4) [`f55fbfa`](https://github.com/MonetizationOS/mos-proxy/commit/f55fbfa80ecc5abaf72dd1032e874fb8e372fae4) Thanks [@benney](https://github.com/benney)! - Fix incorrect API shape for clientMetadata
