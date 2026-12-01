import {environmentManager, QueryClient} from "@tanstack/react-query";
import {invalidateForventetDokumentasjonQuery} from "./utils.ts";
import {isAxiosError} from "axios";
import {cache} from "react";

function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            mutations: {
                onSuccess: (
                    _data,
                    variables: unknown | undefined,
                    _onMutateResult,
                    context
                ): Promise<void> | undefined => invalidateForventetDokumentasjonQuery(context, variables),
                throwOnError: (error) => isAxiosError(error) && error.response?.status === 403,
            },
            queries: {
                throwOnError: (error) => isAxiosError(error) && error.response?.status === 403,
                staleTime: 60 * 1000,
            },
        },
    });
}

let browserQueryClient: QueryClient | undefined = undefined;

const getServerQueryClient = cache(() => makeQueryClient());
export function getQueryClient() {
    if (environmentManager.isServer()) {
        // React cache sørger for at vi gjenbruker samme query client på serveren i løpet av en request-syklus.
        // Cachen blir ugyldig etter at request-syklusen er ferdig, slik at vi får en ny client for hver server-request.
        // Dette er testet i e2e/sikkerhet/ingen-deling-mellom-brukere.test.ts, for å sikre at vi ikke risikerer å dele data mellom brukere.
        return getServerQueryClient();
    } else {
        // Browser: make a new query client if we don't already have one
        // This is very important, so we don't re-make a new client if React
        // suspends during the initial render. This may not be needed if we
        // have a suspense boundary BELOW the creation of the query client
        if (!browserQueryClient) browserQueryClient = makeQueryClient();
        return browserQueryClient;
    }
}
