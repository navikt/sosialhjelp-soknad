import {Heading, LinkCard, VStack} from "@navikt/ds-react";
import {addDays, formatDistance} from "date-fns";
import {getTranslations, getLocale} from "next-intl/server";
import {redirect} from "next/navigation";
import {PabegyntSoknad} from "../../../../generated/model/pabegyntSoknad.ts";
import {LocalizedDate} from "../../../../lib/components/LocalizedDate.tsx";
import {SoknadSide} from "../../../../components/SoknadSide.tsx";
import {getDateFnLocale} from "../../../../lib/i18n/dateFns.ts";
import {getGetSessionInfoQueryOptions} from "../../../../generated/ssr";
import {getFlag, getToggles} from "../../../../featuretoggles/unleash.ts";
import {LinkCardTitle, LinkCardAnchor, LinkCardDescription} from "@navikt/ds-react/LinkCard";
import {getQueryClient} from "../../../../api/queryClient.ts";

const DAYS_BEFORE_DELETION = 14;

const getTimeBeforeDeletion = (sistOppdatert: string, locale?: string) =>
    formatDistance(addDays(new Date(sistOppdatert), DAYS_BEFORE_DELETION), new Date(), {
        locale: getDateFnLocale(locale),
        addSuffix: true,
    });

const getSoknadUri = (soknadId: string, isKort: boolean) =>
    `/sosialhjelp/soknad/skjema${isKort ? "/kort" : ""}/${soknadId}/1`;

const Page = async () => {
    const {open} = await getQueryClient().query(getGetSessionInfoQueryOptions());
    const t = await getTranslations("FortsettSoknad");
    const locale = await getLocale();

    const toggles = await getToggles();
    const nyIntroside = getFlag("sosialhjelp.soknad.nyIntroside", toggles).enabled;
    if (!nyIntroside) {
        redirect("/");
    }

    if (open?.length === 0) {
        redirect("/ny");
    }

    return (
        <SoknadSide>
            <VStack gap="space-8">
                <Heading level="2" size="small" className="lg:text-2xl">
                    {t("title")}
                </Heading>

                <VStack as="ul" gap={{xs: "space-24", lg: "space-32"}}>
                    {open?.map((soknad: PabegyntSoknad) => {
                        const {soknadId, isKort, sistOppdatert} = soknad;

                        return (
                            <li key={soknadId}>
                                <LinkCard data-color="accent">
                                    <LinkCardTitle>
                                        <LinkCardAnchor href={getSoknadUri(soknadId, isKort)}>
                                            {t("cardTitle")} <LocalizedDate date={sistOppdatert} locale={locale} />
                                        </LinkCardAnchor>
                                    </LinkCardTitle>
                                    <LinkCardDescription>
                                        {t("cardDescription")} {getTimeBeforeDeletion(sistOppdatert, locale)}
                                    </LinkCardDescription>
                                </LinkCard>
                            </li>
                        );
                    })}
                </VStack>
            </VStack>
        </SoknadSide>
    );
};

export default Page;
