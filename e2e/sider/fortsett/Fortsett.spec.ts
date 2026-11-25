import {test, expect} from "@playwright/test";
import type {PabegyntSoknad} from "../../../src/generated/model";
import {createMswHelper} from "../../helpers/msw-helpers";

const NY_INTROSIDE_COOKIE = "sosialhjelp.soknad.nyIntroside";
const FORTSETT_URL = "/sosialhjelp/soknad/nb/fortsett";
const NY_URL = /\/sosialhjelp\/soknad(?:\/nb)?\/ny$/;
const SOKNADER: PabegyntSoknad[] = [
    {soknadId: "580cefe2-3bc1-4f4c-b02a-ad1eea0061ed", isKort: false, sistOppdatert: "2026-01-15T11:00:00"},
    {soknadId: "c5294f02-ae87-4a2d-bac7-6225db685cc8", isKort: true, sistOppdatert: "2026-02-20T09:30:00"},
];

let msw: ReturnType<typeof createMswHelper>;

test.beforeEach(async ({request, baseURL}) => {
    if (!baseURL) throw new Error("Playwright baseURL must be configured");
    msw = createMswHelper(request, baseURL);
    await msw.reset();
});

test("shows a link to each open application", async ({page, context}) => {
    await context.addCookies([{name: NY_INTROSIDE_COOKIE, value: "true", domain: "localhost", path: "/"}]);
    await msw.mockSession(SOKNADER);

    await page.goto(FORTSETT_URL);

    await expect(page.getByRole("heading", {name: "Dine påbegynte søknader", exact: true})).toBeVisible();
    const links = page.getByRole("link", {name: /Sist oppdatert/});
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toHaveAttribute("href", `/sosialhjelp/soknad/skjema/${SOKNADER[0].soknadId}/1`);
    await expect(links.nth(1)).toHaveAttribute("href", `/sosialhjelp/soknad/skjema/kort/${SOKNADER[1].soknadId}/1`);
});

test("redirects to the new application page when there are no open applications", async ({page, context}) => {
    await context.addCookies([{name: NY_INTROSIDE_COOKIE, value: "true", domain: "localhost", path: "/"}]);
    await msw.mockSession([]);

    await page.goto(FORTSETT_URL);

    await expect(page).toHaveURL(NY_URL);
});
