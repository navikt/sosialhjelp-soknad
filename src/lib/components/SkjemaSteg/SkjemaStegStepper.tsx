import * as React from "react";
import {useTranslation} from "react-i18next";
import {KortSkjemaPage, SkjemaHeadings, SkjemaPage} from "./SkjemaSteg.tsx";
import {FormProgress, Stepper} from "@navikt/ds-react";
import {useCurrentSoknadIsKort} from "./useCurrentSoknadIsKort.tsx";
import {useFlag} from "../../../featuretoggles/context.tsx";

export const SkjemaStegStepper = ({
    page,
    onStepChange,
}: {
    page: SkjemaPage | KortSkjemaPage;
    onStepChange: (toPage: number) => Promise<unknown>;
}) => {
    const {t} = useTranslation("skjema");
    const kort = useCurrentSoknadIsKort();
    const numSteps = kort ? 4 : 8;
    const newStepper = useFlag("sosialhjelp.soknad.nyStepper").enabled;

    return newStepper ? (
        <nav className={"w-full mx-auto"} aria-label={`hopp til søknadssteg (${numSteps} steg)`}>
            {kort ? (
                <FormProgress totalSteps={5} activeStep={page} onStepChange={onStepChange}>
                    <FormProgress.Step as="button">{t("kontakt.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("begrunnelsebolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("arbeidOgFamilie.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("situasjon.kort.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("oppsummering.tittel")}</FormProgress.Step>
                </FormProgress>
            ) : (
                <FormProgress totalSteps={9} activeStep={page} onStepChange={onStepChange}>
                    <FormProgress.Step as="button">{t("kontakt.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("begrunnelsebolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("arbeidbolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("familiebolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("bosituasjonbolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("inntektbolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("utgifterbolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("opplysningerbolk.tittel")}</FormProgress.Step>
                    <FormProgress.Step as="button">{t("oppsummering.tittel")}</FormProgress.Step>
                </FormProgress>
            )}
        </nav>
    ) : (
        <nav className={"w-full mx-auto"} aria-label={`hopp til søknadssteg (${numSteps} steg)`}>
            <Stepper className={"top-stepper"} activeStep={page} orientation={"horizontal"} onStepChange={onStepChange}>
                {[...Array(numSteps).keys()].map((key) => (
                    <Stepper.Step aria-label={`steg ${key + 1}`} key={key} as="button">
                        {t(SkjemaHeadings[page].tittel)}
                    </Stepper.Step>
                ))}
            </Stepper>
        </nav>
    );
};
