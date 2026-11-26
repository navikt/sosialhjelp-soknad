import {defineConfig} from "orval";

export default defineConfig({
    "soknad-api-client": {
        input: "./soknad-api.json",
        output: {
            mode: "tags-split",
            target: "src/generated",
            schemas: "src/generated/model",
            client: "react-query",
            httpClient: "axios",
            override: {
                mutator: {
                    path: "./src/lib/api/axiosInstance.ts",
                    name: "axiosInstance",
                },
            },
            // Vi bruker ikke mocks enda, og avventer ny versjon av orval
            // som støtter msw v2.
            mock: false,
        },
        hooks: {
            afterAllFilesWrite: "prettier --write",
        },
    },
    // Brukes fra server components. Kallene går direkte til soknad-api med brukerens token via authenticatedFetch.
    "soknad-api-ssr": {
        input: "./soknad-api.json",
        output: {
            mode: "tags-split",
            target: "src/generated/ssr",
            schemas: "src/generated/ssr/model",
            client: "react-query",
            httpClient: "fetch",
            override: {
                fetch: {
                    includeHttpResponseReturnType: false,
                },
                query: {
                    usePrefetch: true,
                },
                mutator: {
                    path: "./src/lib/api/ssr/authenticatedFetch.ts",
                    name: "authenticatedFetch",
                },
            },
            mock: false,
        },
        hooks: {
            afterAllFilesWrite: "prettier --write",
        },
    },
});
