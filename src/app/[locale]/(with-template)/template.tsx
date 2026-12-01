"use client";
import {onLanguageSelect, setParams} from "@navikt/nav-dekoratoren-moduler";
import {configureLogger} from "@navikt/next-logger";
import {useContext, useEffect} from "react";
import {getPathPrefixIncludingLocale} from "../../../getPathPrefixIncludingLocale.ts";
import {ApplicationSpinner} from "../../../lib/components/animasjoner/ApplicationSpinner.tsx";
import {BASE_PATH} from "../../../lib/constants.ts";
import useDecoratorLogin from "../../../lib/hooks/auth/useDecoratorLogin.ts";
import {DigisosContext} from "../../../lib/providers/DigisosContext.ts";

export default function Template({children}: {children: React.ReactNode}) {
    configureLogger({basePath: BASE_PATH});
    const locale = useContext(DigisosContext)!.locale;
    // Alt som bruker window eller dekoratøren, må ligge i useEffect: komponenten rendres også på serveren.
    useEffect(() => {
        document.documentElement.lang = locale;
        setParams({language: locale}).then(() => {});
        onLanguageSelect(({locale: language, url}) =>
            setParams({language}).then(() => {
                const {path} = getPathPrefixIncludingLocale();
                // Bevisst full reload til ny locale-URL fra dekoratøren, ikke intern Next-ruting.
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.assign(`${url}${path}`);
            })
        );
    }, [locale]);

    const {isLoading} = useDecoratorLogin();

    if (isLoading) {
        return <ApplicationSpinner />;
    }

    return children;
}
