import { type ClientMetadataProvider, defaultResolveIdentity, type IdentityProvider } from '../adapters'
import type { Fetcher } from '../adapters/Fetcher'
import { setMosProxyHeaders } from '../apiRequestHeaders'
import type { PipelineContext } from '../context'

export default async function customEndpointRequest(
    ctx: PipelineContext,
    request: Request,
    identityProvider: IdentityProvider | null,
    clientMetadataProvider: ClientMetadataProvider | null,
    apiFetcher: Fetcher,
): Promise<Response | null> {
    const { config, logger } = ctx
    const requestUrl = new URL(request.url)
    const prefix = config.mosEndpointsPrefix

    if (!requestUrl.pathname.startsWith(prefix)) {
        return null
    }

    const target = new URL(request.url)
    target.protocol = config.mosHost.protocol
    target.host = config.mosHost.host
    target.port = config.mosHost.port
    const path = requestUrl.pathname.slice(prefix.length).replace(/^\//, '')
    // An app's endpoints live in a namespace named after the app, which the API addresses with the same segment
    const namespaced = path.match(/^namespaces\/([^/]+)\/(.*)$/)
    target.pathname = namespaced
        ? `/api/v1/envs/${config.mosEnvironment}/namespaces/${namespaced[1]}/endpoints/${namespaced[2]}`
        : `/api/v1/envs/${config.mosEnvironment}/endpoints/${path}`

    const identity = await (identityProvider?.resolve ?? defaultResolveIdentity)({ request, config, logger })
    const clientMetadata = clientMetadataProvider?.build(request) ?? {}

    const apiRequest = new Request(target, request)
    setMosProxyHeaders(apiRequest.headers)
    apiRequest.headers.set('x-mos-key', `PublicBearer ${config.mosSecretKey}`)
    apiRequest.headers.set('x-mos-endpoint-request-context', JSON.stringify({ identity, clientMetadata }))
    return apiFetcher(apiRequest)
}
