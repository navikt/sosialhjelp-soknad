import {test, expect, Page} from "@playwright/test";
import {KvitteringDto} from "../../../src/generated/model";
import {createMswHelper} from "../../helpers/msw-helpers";

const DIGISOS_ID = "2d0492d5-8566-4d19-8f44-03f2ca1157e0";
const KVITTERING = {
    digisosId: DIGISOS_ID,
    tidspunktSendt: "2026-01-15T11:00:00",
    filnavn: "Soknad.pdf",
    storrelse: 1234,
    soknadPdfUrl:
        "http://localhost:8989/sosialhjelp/mock-alt-api/fiks/dokumentlager/dokumentlager/nedlasting/niva4/dok-1",
} satisfies KvitteringDto;

const innsynUrlPattern = new RegExp(`^http://localhost:(?:3000|3002)/sosialhjelp/innsyn/nb/soknad/${DIGISOS_ID}$`);

// Låser nettleserens språk og tidssone, så testen ikke avhenger av maskinen den kjører på (CI bruker en-US og UTC)
test.use({locale: "nb-NO", timezoneId: "Europe/Oslo"});

let msw: ReturnType<typeof createMswHelper>;

test.beforeEach(async ({request, baseURL}) => {
    if (!baseURL) throw new Error("Playwright baseURL must be configured");
    msw = createMswHelper(request, baseURL);
    await msw.reset();
});

test("should show the receipt with submission time, link to innsyn and PDF download", async ({page}) => {
    await msw.mockKvittering(DIGISOS_ID, KVITTERING);

    await page.goto(`/sosialhjelp/soknad/nb/kvittering/${DIGISOS_ID}`);

    await expectKvittering(page);

    expect(page.url()).not.toContain("2026");
    await page.reload();
    await expectKvittering(page);
});

async function expectKvittering(page: Page) {
    await expect(page.getByRole("main", {name: "Søknaden er sendt", exact: true})).toBeVisible();
    await expect(page.getByRole("heading", {name: "Søknaden er sendt", exact: true})).toBeVisible();
    await expect(page.getByRole("button", {name: "Gå til søknaden din på Min side", exact: true})).toHaveAttribute(
        "href",
        innsynUrlPattern
    );
    await expect(page.getByText("15. januar 2026, kl. 11:00")).toBeVisible();
    await expect(page.getByRole("button", {name: "Last ned søknaden din (pdf)", exact: true})).toHaveAttribute(
        "href",
        KVITTERING.soknadPdfUrl
    );
}

test("should redirect when the backend rejects the digisos id as malformed", async ({page}) => {
    await msw.mockKvittering("ikke-en-uuid", {}, 400);

    await page.goto("/sosialhjelp/soknad/nb/kvittering/ikke-en-uuid");

    await expect(page).not.toHaveURL(/kvittering/);
    await expect(page.getByRole("heading", {name: "Søknaden er sendt", exact: true})).not.toBeVisible();
});

// Dagens oppførsel: axios-interceptoren sender 404 videre til /informasjon?reason=axios404,
// som ender på /ny (tom open-liste, flagget på). API-et svarer 404 også når søknaden tilhører en annen bruker.
test("redirects away from the receipt when the backend returns 404", async ({page}) => {
    await msw.mockKvittering(DIGISOS_ID, {}, 404);

    await page.goto(`/sosialhjelp/soknad/nb/kvittering/${DIGISOS_ID}`);

    await expect(page).toHaveURL(/\/sosialhjelp\/soknad\/ny$/);
    await expect(page.getByRole("heading", {name: "Søknaden er sendt", exact: true})).not.toBeVisible();
});
