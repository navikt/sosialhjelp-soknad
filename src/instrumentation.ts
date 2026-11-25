/* eslint-disable @typescript-eslint/no-require-imports */

export async function register(): Promise<void> {
    if (process.env.NEXT_RUNTIME === "nodejs") {
        await require("pino");
        await import("@navikt/next-logger");
        await require("next-logger");

        if (process.env.NEXT_PUBLIC_DIGISOS_ENV === "e2e") {
            const {logger} = await import("@navikt/next-logger");
            const {e2eServer} = await import("./mocks/e2eServer");

            e2eServer.listen({
                onUnhandledRequest(request) {
                    const pathname = new URL(request.url).pathname;
                    if (pathname.startsWith("/api/") || pathname.startsWith("/sosialhjelp/")) {
                        logger.warn(`[MSW] Unhandled request: ${request.method} ${pathname}`);
                    }
                },
            });
            logger.info("[MSW] E2E server started");
        }
    }
}
