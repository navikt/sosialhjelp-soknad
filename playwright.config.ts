import {defineConfig, devices} from "@playwright/test";

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    // MSW handlers live on a shared globalThis server, so tests must not run in parallel.
    workers: 1,
    reporter: process.env.CI ? "blob" : "html",
    timeout: 30 * 1000,

    globalSetup: "./e2e/global-setup",

    use: {
        baseURL: "http://localhost:3001",
        trace: "on-first-retry",
        storageState: "e2e/.auth/storage.json",
    },

    projects: [
        {
            name: "chromium",
            use: {...devices["Desktop Chrome"]},
        },
        {
            name: "firefox",
            use: {...devices["Desktop Firefox"]},
        },
        {
            name: "Pixel 7",
            use: {...devices["Pixel 7"]},
        },
    ],

    webServer: process.env.CI
        ? undefined
        : {
              command: "NEXT_PUBLIC_DIGISOS_ENV=e2e pnpm run dev",
              url: "http://localhost:3001/sosialhjelp/soknad/internal/isAlive",
              reuseExistingServer: false,
              timeout: 120 * 1000,
          },
});
