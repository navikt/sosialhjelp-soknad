import {dehydrate, HydrationBoundary} from "@tanstack/react-query";
import {NextIntlClientProvider} from "next-intl";
import {getQueryClient} from "../../api/queryClient.ts";
import {prefetchGetSessionInfoQuery} from "../../generated/ssr/informasjon-ressurs/informasjon-ressurs.ts";
import {Driftsmeldinger} from "../../lib/driftsmeldinger/Driftsmeldinger.tsx";
import {supportedLanguageOrFallback} from "../../lib/i18n/common.ts";
import {DigisosContextProvider} from "../../lib/providers/DigisosContextProvider.tsx";

export default async function Layout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{locale: string}>;
}) {
    const locale = supportedLanguageOrFallback((await params).locale);

    const queryClient = getQueryClient();
    await prefetchGetSessionInfoQuery(queryClient);

    return (
        <NextIntlClientProvider locale={locale}>
            <HydrationBoundary state={dehydrate(queryClient)}>
                <DigisosContextProvider locale={locale}>
                    <Driftsmeldinger />
                    {children}
                </DigisosContextProvider>
            </HydrationBoundary>
        </NextIntlClientProvider>
    );
}
