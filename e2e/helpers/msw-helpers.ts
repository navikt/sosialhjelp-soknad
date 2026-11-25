import type {APIRequestContext} from "@playwright/test";
import type {PabegyntSoknad, SessionResponse, StartSoknadResponseDto} from "../../src/generated/model";

type MockMethod = "GET" | "POST" | "PUT" | "DELETE";

export class MswHelper {
    constructor(
        private request: APIRequestContext,
        private baseURL: string
    ) {}

    async mockEndpoint(endpoint: string, response: unknown, statusCode?: number, method: MockMethod = "GET") {
        await this.post({endpoint, response, statusCode, method});
    }

    async mockKvittering(digisosId: string, response: unknown, statusCode = 200) {
        await this.mockEndpoint(`*/sosialhjelp/soknad-api/kvittering/${digisosId}`, response, statusCode);
    }

    async mockSession(open: PabegyntSoknad[]) {
        const session: SessionResponse = {
            userBlocked: false,
            daysBeforeDeletion: 14,
            open,
            numRecentlySent: 0,
            maxUploadSizeBytes: 10485760,
            personId: "test-person-id",
        };
        await this.mockEndpoint("*/sosialhjelp/soknad-api/informasjon/session", session);
    }

    async mockCreateSoknad(response: StartSoknadResponseDto, statusCode = 200) {
        await this.mockEndpoint("*/sosialhjelp/soknad-api/soknad/create", response, statusCode, "POST");
    }

    async reset() {
        await this.post({endpoint: "reset"});
    }

    private async post(data: {endpoint: string; response?: unknown; statusCode?: number; method?: MockMethod}) {
        const url = new URL("/sosialhjelp/soknad/api/test/msw", this.baseURL).toString();
        const result = await this.request.post(url, {data});
        if (!result.ok()) {
            throw new Error(`Failed to configure MSW: ${result.status()} ${result.statusText()}`);
        }
    }
}

export function createMswHelper(request: APIRequestContext, baseURL: string): MswHelper {
    return new MswHelper(request, baseURL);
}
