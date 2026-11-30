import {useLocale, useTranslations} from "next-intl";
import {Accordion, Heading, Link} from "@navikt/ds-react";
import {AccordionContent, AccordionHeader, AccordionItem} from "@navikt/ds-react/Accordion";
import digisosConfig from "../../../../lib/config.ts";
import {supportedLanguageOrFallback} from "../../../../lib/i18n/common.ts";
import {umamiTrack} from "../../../umami.ts";

export default function KvitteringInformasjon({innsynHref}: {innsynHref: string}) {
    const t = useTranslations("Kvittering");
    const language = supportedLanguageOrFallback(useLocale());

    return (
        <div>
            <Heading size={"medium"} level="3" spacing>
                {t("info")}
            </Heading>
            <Accordion>
                <AccordionItem
                    onOpenChange={(open: boolean) => {
                        if (open) {
                            umamiTrack("Kvitteringsside - Accordion opened", {
                                accordion: "Nyttig å vite",
                                item: "Mangler du dokumentasjon?",
                            });
                        }
                    }}
                >
                    <AccordionHeader>{t("dokumentasjon.tittel")}</AccordionHeader>
                    <AccordionContent>
                        <div className="py-2">
                            {t.rich("dokumentasjon.tekst", {
                                dokumentasjon: (chunks) => (
                                    <Link inlineText href={innsynHref} rel="noreferrer">
                                        {chunks}
                                    </Link>
                                ),
                            })}
                        </div>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem
                    onOpenChange={(open: boolean) => {
                        if (open) {
                            umamiTrack("Kvitteringsside - Accordion opened", {
                                accordion: "Nyttig å vite",
                                item: "Når utbetales pengene?",
                            });
                        }
                    }}
                >
                    <AccordionHeader>{t("utbetaling.tittel")}</AccordionHeader>
                    <AccordionContent>
                        <div className="py-2">
                            {t.rich("utbetaling.tekst", {
                                utbetalinger: (chunks) => (
                                    <Link
                                        inlineText
                                        href={`${digisosConfig.innsynURL}/${language}/utbetalinger`}
                                        rel="noreferrer"
                                    >
                                        {chunks}
                                    </Link>
                                ),
                            })}
                        </div>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem
                    onOpenChange={(open: boolean) => {
                        if (open) {
                            umamiTrack("Kvitteringsside - Accordion opened", {
                                accordion: "Nyttig å vite",
                                item: "Har du spørsmål angående søknaden din?",
                            });
                        }
                    }}
                >
                    <AccordionHeader>{t("sporsmal.tittel")}</AccordionHeader>
                    <AccordionContent>
                        <div className="py-2">
                            {t.rich("sporsmal.tekst", {
                                navKontor: (chunks) => (
                                    <Link inlineText href="https://www.nav.no/sok-nav-kontor">
                                        {chunks}
                                    </Link>
                                ),
                                telefon: (chunks) => (
                                    <Link inlineText href="tel:+4755553333">
                                        {chunks}
                                    </Link>
                                ),
                            })}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
