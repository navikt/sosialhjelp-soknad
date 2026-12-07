import {describe, it, expect, vi, afterEach} from "vitest";
import {handleSessionCheck} from "./useDecoratorLogin";

/*
 * Kontrakt: handleSessionCheck(router) returnerer en status.
 *  - "avvist": en redirect (login eller logout) er startet. Kalleren skal IKKE vise innhold eller hente data.
 *  - "godkjent": sesjonen er aktiv og dekoratøren og søknaden gjelder samme person.
 *
 * Feil ved henting fra dekoratøren eller soknad-api gir "godkjent" (fail-open), som i dag.
 * Wonderwall er den egentlige porten, og en nede dekoratør skal ikke stenge alle ute.
 * Endres dette til fail-closed, er det et bevisst valg: oppdater testene under «fail-open».
 *
 * Om sjekken er slått på (prod, preprod, dev), avgjøres av hooken, ikke av denne funksjonen.
 */

const mocked = vi.hoisted(() => {
    return {
        getSessionInfo: vi.fn(),
    };
});

vi.mock("../../../generated/informasjon-ressurs/informasjon-ressurs.ts", () => ({
    getSessionInfo: mocked.getSessionInfo,
}));

const LOGIN_URL = "https://login.ekstern.dev.nav.no/oauth2/login?redirect=http://localhost:3000/";

const aktivSesjon = () => Promise.resolve({status: 200, json: () => Promise.resolve({session: {active: true}})});
const dekoratorBruker = (userId: string) =>
    Promise.resolve({status: 200, ok: true, json: () => Promise.resolve({userId})});

const lagRouter = () => ({replace: vi.fn()});

describe("handleSessionCheck", () => {
    afterEach(() => {
        vi.clearAllMocks();
        vi.unstubAllGlobals();
    });

    it("avviser og sender til login ved 401 fra /oauth2/session", async () => {
        const router = lagRouter();
        vi.stubGlobal(
            "fetch",
            vi.fn(() => Promise.resolve({status: 401}))
        );

        // @ts-expect-error Not fully mocked object
        const status = await handleSessionCheck(router);

        expect(status).toBe("avvist");
        expect(router.replace).toHaveBeenCalledWith(LOGIN_URL);
    });

    it("avviser og sender til login når sesjonen ikke er aktiv", async () => {
        const router = lagRouter();
        vi.stubGlobal(
            "fetch",
            vi.fn(() => Promise.resolve({status: 200, json: () => Promise.resolve({session: {active: false}})}))
        );

        // @ts-expect-error Not fully mocked object
        const status = await handleSessionCheck(router);

        expect(status).toBe("avvist");
        expect(router.replace).toHaveBeenCalledWith(LOGIN_URL);
    });

    it("avviser og sender til logout når dekoratøren og søknaden gjelder ulike personer", async () => {
        const router = lagRouter();
        vi.stubGlobal(
            "fetch",
            vi.fn().mockReturnValueOnce(aktivSesjon()).mockReturnValueOnce(dekoratorBruker("12345"))
        );
        mocked.getSessionInfo.mockResolvedValue({personId: "67890"});

        // @ts-expect-error Not fully mocked object
        const status = await handleSessionCheck(router);

        expect(status).toBe("avvist");
        expect(router.replace).toHaveBeenCalledWith("");
    });

    it("godkjenner når sesjonen er aktiv og det er samme person", async () => {
        const router = lagRouter();
        vi.stubGlobal(
            "fetch",
            vi.fn().mockReturnValueOnce(aktivSesjon()).mockReturnValueOnce(dekoratorBruker("12345"))
        );
        mocked.getSessionInfo.mockResolvedValue({personId: "12345"});

        // @ts-expect-error Not fully mocked object
        const status = await handleSessionCheck(router);

        expect(status).toBe("godkjent");
        expect(router.replace).not.toHaveBeenCalled();
    });

    describe("fail-open", () => {
        it("godkjenner når dekoratørens /auth svarer med feil", async () => {
            const router = lagRouter();
            vi.stubGlobal(
                "fetch",
                vi
                    .fn()
                    .mockReturnValueOnce(aktivSesjon())
                    .mockReturnValueOnce(Promise.resolve({status: 500, ok: false, statusText: "Server Error"}))
            );
            mocked.getSessionInfo.mockResolvedValue({personId: "12345"});

            // @ts-expect-error Not fully mocked object
            const status = await handleSessionCheck(router);

            expect(status).toBe("godkjent");
            expect(router.replace).not.toHaveBeenCalled();
        });

        it("godkjenner når /oauth2/session ikke svarer (nettverksfeil)", async () => {
            const router = lagRouter();
            vi.stubGlobal(
                "fetch",
                vi.fn(() => Promise.reject(new Error("network")))
            );

            // @ts-expect-error Not fully mocked object
            const status = await handleSessionCheck(router);

            expect(status).toBe("godkjent");
            expect(router.replace).not.toHaveBeenCalled();
        });
    });
});
