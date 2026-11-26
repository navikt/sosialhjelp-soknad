import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";

// Kontrakt: authenticatedFetch<T>(path, init?) returnerer JSON-body direkte.
// URL bygges fra proxy-konfigurasjonen; Authorization videresendes uendret, Cookie sendes ikke,
// og fetch bruker cache: "no-store". Manglende Authorization stopper fetch, unntatt i e2e.
// Ikke-ok svar gir AuthenticatedFetchError med status og pathname uten sensitivt innhold i feilen.

const {requestHeaders, requestCookies} = vi.hoisted(() => ({
    requestHeaders: vi.fn(),
    requestCookies: vi.fn(),
}));

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({
    headers: requestHeaders,
    cookies: requestCookies,
}));

vi.mock("../../config.ts", () => ({
    default: {
        proxy: {
            hostname: "soknad-api",
            basePath: "/sosialhjelp/soknad-api",
            https: false,
        },
    },
}));

import {AuthenticatedFetchError, authenticatedFetch} from "./authenticatedFetch";

const fetchMock = vi.fn();
const requestCookieList = [
    {name: "session", value: "SYNTHETIC_SESSION"},
    {name: "preference", value: "SYNTHETIC_PREFERENCE"},
];

describe("authenticatedFetch", () => {
    beforeEach(() => {
        requestHeaders.mockReset().mockResolvedValue(new Headers({authorization: "Bearer TEST_TOKEN"}));
        requestCookies.mockReset().mockResolvedValue({getAll: () => requestCookieList});
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
        vi.stubEnv("NEXT_PUBLIC_DIGISOS_ENV", "dev");
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it("bygger URL fra proxy-konfigurasjonen og sender Authorization uten Cookie med no-store", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify({id: "SYNTHETIC_ID"}), {
                status: 200,
                headers: {"content-type": "application/json"},
            })
        );

        await authenticatedFetch("/saker/SYNTHETIC_ID", {cache: "force-cache"});

        expect(String(fetchMock.mock.calls[0][0])).toBe("http://soknad-api/sosialhjelp/soknad-api/saker/SYNTHETIC_ID");
        const fetchOptions = fetchMock.mock.calls[0][1] as RequestInit;
        const sentHeaders = new Headers(fetchOptions.headers);
        expect(sentHeaders.get("authorization")).toBe("Bearer TEST_TOKEN");
        expect(sentHeaders.has("cookie")).toBe(false);
        expect(fetchOptions.cache).toBe("no-store");
    });

    it("kaster før fetch når Authorization mangler", async () => {
        requestHeaders.mockResolvedValue(new Headers());

        await expect(authenticatedFetch("/saker/SYNTHETIC_ID")).rejects.toThrow();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("kaller fetch uten Authorization i e2e", async () => {
        vi.stubEnv("NEXT_PUBLIC_DIGISOS_ENV", "e2e");
        requestHeaders.mockResolvedValue(new Headers());
        fetchMock.mockResolvedValue(new Response("{}", {status: 200, headers: {"content-type": "application/json"}}));

        await authenticatedFetch("/saker/SYNTHETIC_ID");

        expect(fetchMock).toHaveBeenCalledOnce();
        expect(new Headers(fetchMock.mock.calls[0][1].headers).has("authorization")).toBe(false);
    });

    it.each([404, 500])("kaster en trygg AuthenticatedFetchError for HTTP %i", async (status) => {
        fetchMock.mockResolvedValue(
            new Response("HEMMELIG_BODY", {
                status,
                headers: {"content-type": "text/plain"},
            })
        );

        const error = await authenticatedFetch("/saker/SYNTHETIC_ID").catch((caught: unknown) => caught);

        expect(error).toBeInstanceOf(AuthenticatedFetchError);
        expect(error).toMatchObject({
            status,
            pathname: "/sosialhjelp/soknad-api/saker/SYNTHETIC_ID",
        });
        expect((error as Error).message).not.toContain("Bearer TEST_TOKEN");
        expect((error as Error).message).not.toContain("HEMMELIG_BODY");
        expect(String(error)).not.toContain("Bearer TEST_TOKEN");
        expect(String(error)).not.toContain("HEMMELIG_BODY");
    });

    it("returnerer parsed JSON-body direkte for en OK-respons", async () => {
        const responseBody = {id: "SYNTHETIC_ID", state: "IN_PROGRESS"};
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify(responseBody), {
                status: 200,
                headers: {"content-type": "application/json"},
            })
        );

        await expect(authenticatedFetch<typeof responseBody>("/saker/SYNTHETIC_ID")).resolves.toEqual(responseBody);
    });
});
