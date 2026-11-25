import {test, expect} from "@playwright/test";
import {createMswHelper} from "../../helpers/msw-helpers";

const NY_INTROSIDE_COOKIE = "sosialhjelp.soknad.nyIntroside";
const SOKNAD_ID = "3c7f7e11-e1d0-4b6c-9c79-2b9e2984b2b1";
const FRONT_PAGE_URL = /\/sosialhjelp\/soknad(?:\/nb)?\/?$/;

let msw: ReturnType<typeof createMswHelper>;

test.beforeEach(async ({request, baseURL}) => {
    if (!baseURL) throw new Error("Playwright baseURL must be configured");
    msw = createMswHelper(request, baseURL);
    await msw.reset();
    await msw.mockSession([]);
});

test("shows the intro page when the new intro flag is on", async ({page, context}) => {
    await context.addCookies([{name: NY_INTROSIDE_COOKIE, value: "true", domain: "localhost", path: "/"}]);

    await page.goto("/sosialhjelp/soknad/nb/ny");

    await expect(page.getByRole("heading", {name: "Før du søker", exact: true})).toBeVisible();
    await expect(page.getByRole("button", {name: "Start søknaden", exact: true})).toBeVisible();
});

test("redirects to the front page when the new intro flag is off", async ({page, context}) => {
    await context.addCookies([{name: NY_INTROSIDE_COOKIE, value: "false", domain: "localhost", path: "/"}]);

    await page.goto("/sosialhjelp/soknad/nb/ny");

    await expect(page).toHaveURL(FRONT_PAGE_URL);
});

test("creates a new application and navigates to its first step", async ({page, context}) => {
    await context.addCookies([{name: NY_INTROSIDE_COOKIE, value: "true", domain: "localhost", path: "/"}]);
    await msw.mockCreateSoknad({soknadId: SOKNAD_ID, useKortSoknad: false});

    await page.goto("/sosialhjelp/soknad/nb/ny");
    await page.getByRole("checkbox", {name: "Jeg vil svare så godt jeg kan på spørsmålene i søknaden."}).check();
    await page.getByRole("button", {name: "Start søknaden", exact: true}).click();

    await expect(page).toHaveURL(new RegExp(`/sosialhjelp/soknad/skjema/${SOKNAD_ID}/1$`));
});
