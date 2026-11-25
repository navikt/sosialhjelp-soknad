import {http, HttpResponse} from "msw";
import {setupServer} from "msw/node";
import type {SetupServer} from "msw/node";
import {logger} from "@navikt/next-logger";
import type {SessionResponse} from "../generated/model";

declare global {
    var __E2E_MSW_SERVER__: SetupServer | undefined;
}

const getE2eServer = (): SetupServer => {
    if (!globalThis.__E2E_MSW_SERVER__) {
        globalThis.__E2E_MSW_SERVER__ = setupServer(
            http.get("*/sosialhjelp/soknad-api/informasjon/session", () => {
                logger.warn("[MSW] Using default handler for /sosialhjelp/soknad-api/informasjon/session");
                return HttpResponse.json({
                    userBlocked: false,
                    daysBeforeDeletion: 14,
                    open: [],
                    numRecentlySent: 0,
                    maxUploadSizeBytes: 10485760,
                    personId: "12345678901",
                } satisfies SessionResponse);
            }),
            http.get("*/sosialhjelp/soknad-api/kvittering/:digisosId", ({params}) => {
                logger.warn(`[MSW] Using default handler for /sosialhjelp/soknad-api/kvittering/${params.digisosId}`);
                return HttpResponse.json({}, {status: 404});
            })
        );
    }

    return globalThis.__E2E_MSW_SERVER__;
};

export const e2eServer = getE2eServer();
