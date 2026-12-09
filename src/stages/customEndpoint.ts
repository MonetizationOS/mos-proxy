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
    const endpointsPath = apiEndpointsPath(requestUrl.pathname, config.mosEndpointsPrefix, config.mosNamespacesPrefix)
    if (endpointsPath === null) {
        return null
    }

    const target = new URL(request.url)
    target.protocol = config.mosHost.protocol
    target.host = config.mosHost.host
    target.port = config.mosHost.port
    target.pathname = `/api/v1/envs/${config.mosEnvironment}/${endpointsPath}`

    const identity = await (identityProvider?.resolve ?? defaultResolveIdentity)({ request, config, logger })
    const clientMetadata = clientMetadataProvider?.build(request) ?? {}

    const apiRequest = new Request(target, request)
    setMosProxyHeaders(apiRequest.headers)
    apiRequest.headers.set('x-mos-key', `PublicBearer ${config.mosSecretKey}`)
    apiRequest.headers.set('x-mos-endpoint-request-context', JSON.stringify({ identity, clientMetadata }))
    return apiFetcher(apiRequest)
}

// An app's endpoints live in a namespace named after the app, so the proxy mirrors the API's namespaced path
function apiEndpointsPath(pathname: string, endpointsPrefix: string, namespacesPrefix: string): string | null {
    if (pathname.startsWith(namespacesPrefix)) {
        const appEndpoint = pathname.slice(namespacesPrefix.length).match(/^\/?([^/]+)\/endpoints\/(.*)$/)
        if (appEndpoint) {
            return `namespaces/${appEndpoint[1]}/endpoints/${appEndpoint[2]}`
        }
    }
    if (pathname.startsWith(endpointsPrefix)) {
        return `endpoints/${pathname.slice(endpointsPrefix.length).replace(/^\//, '')}`
    }
    return null
}
