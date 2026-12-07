import {redirect} from "next/navigation";
import {logger} from "@navikt/next-logger";
import {BASE_PATH} from "../../../lib/constants.ts";

export async function GET(_request: Request) {
    logger.info("Redirecting from /link to application start");
    redirect(BASE_PATH);
}
