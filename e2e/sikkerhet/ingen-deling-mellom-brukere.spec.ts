import {test, expect, type Browser} from "@playwright/test";
import type {PabegyntSoknad} from "../../src/generated/model";
import {createMswHelper} from "../helpers/msw-helpers";

/*
 * Sikrer at serveren ikke deler brukerdata mellom forespørsler, for eksempel via en QueryClient på modulnivå.
 *
 * To «brukere» i hver sin nettleserkontekst laster samme side etter hverandre med ulik sesjon.
 * JavaScript er slått av, så vi ser bare det serveren sendte. Vi sjekker hele HTML-en,
 * også RSC-payloaden og dehydrerte data til HydrationBoundary, ikke bare det som vises.
 */

const NY_INTROSIDE_COOKIE = "sosialhjelp.soknad.nyIntroside";

const SOKNAD_A: PabegyntSoknad = {
    soknadId: "580cefe2-3bc1-4f4c-b02a-ad1eea0061ed",
    isKort: false,
    sistOppdatert: "2026-01-15T11:00:00",
};
const SOKNAD_B: PabegyntSoknad = {
    soknadId: "c5294f02-ae87-4a2d-bac7-6225db685cc8",
    isKort: true,
    sistOppdatert: "2026-02-20T09:30:00",
};

// /ny henter ingen data selv, så en lekkasje der kommer fra layoutens prefetch.
// /fortsett henter også sesjonen på siden.
const SIDER = [
    {navn: "/ny", url: "/sosialhjelp/soknad/nb/ny"},
    {navn: "/fortsett", url: "/sosialhjelp/soknad/nb/fortsett"},
];

let msw: ReturnType<typeof createMswHelper>;

test.beforeEach(async ({request, baseURL}) => {
    if (!baseURL) throw new Error("Playwright baseURL must be configured");
    msw = createMswHelper(request, baseURL);
    await msw.reset();
});

const lagBruker = async (browser: Browser, baseURL: string | undefined) => {
    const context = await browser.newContext({baseURL, javaScriptEnabled: false});
    await context.addCookies([{name: NY_INTROSIDE_COOKIE, value: "true", domain: "localhost", path: "/"}]);
    return context;
};

for (const side of SIDER) {
    test(`${side.navn} does not share session data between requests from different users`, async ({
        browser,
        baseURL,
    }) => {
        const brukerA = await lagBruker(browser, baseURL);
        await msw.mockSession([SOKNAD_A]);
        const sideA = await brukerA.newPage();
        await sideA.goto(side.url);
        // Kontroll: A sine data skal faktisk være med i A sin HTML, ellers beviser ikke testen noe.
        expect(await sideA.content()).toContain(SOKNAD_A.soknadId);

        const brukerB = await lagBruker(browser, baseURL);
        await msw.mockSession([SOKNAD_B]);
        const sideB = await brukerB.newPage();
        await sideB.goto(side.url);
        const htmlB = await sideB.content();
        expect(htmlB).toContain(SOKNAD_B.soknadId);
        expect(htmlB).not.toContain(SOKNAD_A.soknadId);

        await brukerA.close();
        await brukerB.close();
    });
}
