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
                operations: {
                    adresseSokPost: {query: {useQuery: true}},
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
});
