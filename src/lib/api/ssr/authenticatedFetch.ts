import "server-only";
import {headers} from "next/headers";
import digisosConfig from "../../config.ts";

/**
 * Feil fra soknad-api ved kall fra serveren.
 * Inneholder bare status og sti. Svarteksten fra backend og tokenet holdes utenfor,
 * fordi feilmeldinger havner i logger og Faro.
 */
export class AuthenticatedFetchError extends Error {
    constructor(
        public readonly status: number,
        public readonly pathname: string
    ) {
        super(`soknad-api svarte ${status} på ${pathname}`);
        this.name = "AuthenticatedFetchError";
    }
}

// Internt i clusteret, samme mål som proxyen i src/app/api/soknad-api/[...path]/route.ts.
const buildUrl = (path: string): URL => {
    if (!digisosConfig.proxy) throw new Error("soknad-api proxy er ikke konfigurert");
    const {hostname, basePath, https, port} = digisosConfig.proxy;
    const protocol = https ? "https" : "http";
    const portPart = port ? `:${port}` : "";
    return new URL(`${protocol}://${hostname}${portPart}${basePath}${path}`);
};

// I e2e finnes ingen Wonderwall, så forespørselen har ikke token. MSW svarer i stedet for soknad-api.
const isE2e = () => process.env.NEXT_PUBLIC_DIGISOS_ENV === "e2e";

/**
 * Kaller soknad-api fra en server component med brukerens token.
 * Brukes som mutator av orval-målet soknad-api-ssr.
 */
export const authenticatedFetch = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const authorization = (await headers()).get("authorization");
    if (!authorization && !isE2e()) {
        throw new Error("Mangler Authorization-header. Kom forespørselen via Wonderwall?");
    }

    const requestHeaders = new Headers(options.headers);
    if (authorization) requestHeaders.set("Authorization", authorization);

    const url = buildUrl(path);
    const response = await fetch(url, {...options, headers: requestHeaders, cache: "no-store"});

    if (!response.ok) {
        throw new AuthenticatedFetchError(response.status, url.pathname);
    }

    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
};

export default authenticatedFetch;
