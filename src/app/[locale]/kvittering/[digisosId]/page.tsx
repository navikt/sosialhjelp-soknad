"use client";

import {Heading, HStack, Link} from "@navikt/ds-react";
import {InfoCard, InfoCardContent, InfoCardHeader, InfoCardTitle} from "@navikt/ds-react/InfoCard";
import {useLocale, useTranslations} from "next-intl";
import {redirect, useParams} from "next/navigation";
import {isAxiosError} from "axios";
import {onLanguageSelect, setParams} from "@navikt/nav-dekoratoren-moduler";
import {useEffect} from "react";
import digisosConfig from "../../../../lib/config.ts";
import {useFlag} from "../../../../featuretoggles/context.tsx";
import {supportedLanguageOrFallback} from "../../../../lib/i18n/common.ts";
import {useRouter} from "../../../../i18n/routing.ts";
import {getPathPrefixIncludingLocale} from "../../../../getPathPrefixIncludingLocale.ts";
import {CheckmarkCircleFillIcon, LightBulbIcon} from "@navikt/aksel-icons";
import {SoknadSide} from "../../../../components/SoknadSide.tsx";
import KvitteringKnapper from "./KvitteringKnapper.tsx";
import KvitteringProsess from "./KvitteringProsess.tsx";
import KvitteringInformasjon from "./KvitteringInformasjon.tsx";
import {useSesjonsstatus} from "../../../../lib/auth/Sesjonssjekk.tsx";
import {useHentKvittering} from "../../../../generated";
import {ApplicationSpinner} from "../../../../lib/components/animasjoner/ApplicationSpinner.tsx";

export default function KvitteringPage() {
    const visKvittering = useFlag("sosialhjelp.soknad.kvittering").enabled;
    if (!visKvittering) {
        redirect("/");
    }

    const {digisosId} = useParams<{digisosId: string}>();
    const language = supportedLanguageOrFallback(useLocale());
    const t = useTranslations("Kvittering");
    const sesjonsstatus = useSesjonsstatus();
    const {data, isPending, error} = useHentKvittering(digisosId, {
        query: {retry: 0, enabled: sesjonsstatus === "godkjent"},
    });
    const router = useRouter();

    useEffect(() => {
        document.documentElement.lang = language;
        void setParams({language});

        onLanguageSelect(({locale}) => {
            const {path} = getPathPrefixIncludingLocale();
            router.replace(path, {locale: supportedLanguageOrFallback(locale)});
        });
    }, [language, router]);

    if (isAxiosError(error) && error.response?.status === 400) {
        redirect("/");
    }

    if (sesjonsstatus !== "godkjent" || isPending) return <ApplicationSpinner />;

    const href = `${digisosConfig.innsynURL}/${language}/soknad/${encodeURIComponent(digisosId)}`;

    return (
        <SoknadSide labelledBy="kvittering-heading">
            <HStack align="center" gap="space-12" wrap={false}>
                <CheckmarkCircleFillIcon
                    fontSize={"3rem"}
                    className={"text-ax-text-success-subtle"}
                    aria-hidden="true"
                />
                <Heading id="kvittering-heading" level="2" size="large">
                    {t("tittel")}
                </Heading>
            </HStack>

            <KvitteringProsess tidspunktSendt={data?.tidspunktSendt} />
            <KvitteringInformasjon innsynHref={href} />

            <InfoCard as="section" data-color="info">
                <InfoCardHeader icon={<LightBulbIcon aria-hidden />}>
                    <InfoCardTitle as="h3">{t("status.tittel")}</InfoCardTitle>
                </InfoCardHeader>
                <InfoCardContent>
                    {t.rich("status.tekst", {
                        minSide: (chunks) => <Link href="https://nav.no/sosialhjelp/innsyn">{chunks}</Link>,
                    })}
                </InfoCardContent>
            </InfoCard>

            <KvitteringKnapper innsynHref={href} soknadPdfUrl={data?.soknadPdfUrl} />
        </SoknadSide>
    );
}
