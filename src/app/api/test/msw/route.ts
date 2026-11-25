import {NextRequest, NextResponse} from "next/server";
import {http, HttpResponse, type JsonBodyType} from "msw";

export const runtime = "nodejs";

const HANDLERS = {GET: http.get, POST: http.post, PUT: http.put, DELETE: http.delete} as const;
type AllowedMethod = keyof typeof HANDLERS;
const isAllowedMethod = (value: unknown): value is AllowedMethod =>
    typeof value === "string" && Object.hasOwn(HANDLERS, value);

export async function POST(request: NextRequest) {
    if (process.env.NEXT_PUBLIC_DIGISOS_ENV !== "e2e") {
        return NextResponse.json({error: "Not found"}, {status: 404});
    }

    const body: unknown = await request.json().catch(() => undefined);
    if (!body || typeof body !== "object") {
        return NextResponse.json({error: "Invalid request"}, {status: 400});
    }

    const {endpoint, response, statusCode, method} = body as {
        endpoint?: unknown;
        response?: JsonBodyType;
        statusCode?: unknown;
        method?: unknown;
    };

    const {e2eServer} = await import("../../../../mocks/e2eServer");
    if (endpoint === "reset") {
        e2eServer.resetHandlers();
        return NextResponse.json({success: true});
    }

    if (
        typeof endpoint !== "string" ||
        !endpoint.startsWith("*/sosialhjelp/soknad-api/") ||
        (statusCode !== undefined &&
            (typeof statusCode !== "number" ||
                !Number.isInteger(statusCode) ||
                statusCode < 100 ||
                statusCode > 599)) ||
        (method !== undefined && !isAllowedMethod(method))
    ) {
        return NextResponse.json({error: "Invalid mock configuration"}, {status: 400});
    }

    const handler = HANDLERS[method === undefined ? "GET" : method];
    e2eServer.use(
        handler(endpoint, () => HttpResponse.json(response, {status: statusCode === undefined ? 200 : statusCode}))
    );

    return NextResponse.json({success: true});
}
