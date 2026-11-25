import {APIRequestContext} from "@playwright/test";

export class MswHelper {
    constructor(
        private request: APIRequestContext,
        private baseURL: string
    ) {}

    async mockEndpoint(endpoint: string, response: unknown, statusCode?: number) {
        await this.post({endpoint, response, statusCode});
    }

    async mockKvittering(digisosId: string, response: unknown, statusCode = 200) {
        await this.mockEndpoint(`*/sosialhjelp/soknad-api/kvittering/${digisosId}`, response, statusCode);
    }

    async reset() {
        await this.post({endpoint: "reset"});
    }

    private async post(data: {endpoint: string; response?: unknown; statusCode?: number}) {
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
