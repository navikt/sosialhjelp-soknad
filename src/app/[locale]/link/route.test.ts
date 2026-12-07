import {describe, expect, it, vi} from "vitest";
import {GET} from "./route.ts";

const mockInfo = vi.hoisted(() => vi.fn());

vi.mock("@navikt/next-logger", () => ({
    logger: {info: mockInfo},
}));

describe("GET /link", () => {
    it.each([
        "",
        "?goto=%2Fsosialhjelp%2Fsoknad%2Fny",
        "?goto=https%3A%2F%2Fevil.example",
        "?goto=%2F%2Fevil.example",
        "?goto=%2F%5Cevil.example",
    ])("redirects to the application start regardless of query: %s", async (query) => {
        const request = new Request(`https://www.nav.no/sosialhjelp/soknad/nb/link${query}`);

        await expect(GET(request)).rejects.toMatchObject({
            digest: "NEXT_REDIRECT;replace;/sosialhjelp/soknad;307;",
        });
        expect(mockInfo).toHaveBeenLastCalledWith("Redirecting from /link to application start");
    });
});
