"use client";
import {onLanguageSelect, setParams} from "@navikt/nav-dekoratoren-moduler";
import {configureLogger} from "@navikt/next-logger";
import {useContext, useEffect} from "react";
import {getPathPrefixIncludingLocale} from "../../../getPathPrefixIncludingLocale.ts";
import {BASE_PATH} from "../../../lib/constants.ts";
import {DigisosContext} from "../../../lib/providers/DigisosContext.ts";

/**
 * Holder språket i dekoratøren i synk med siden. Rendrer ingenting.
 */
export default function DekoratorSprak() {
    const locale = useContext(DigisosContext)!.locale;

    useEffect(() => {
        configureLogger({basePath: BASE_PATH});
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

    return null;
}
