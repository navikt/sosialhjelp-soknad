"use client";

import {ReactNode, useReducer} from "react";
import {initialValideringState, valideringsReducer} from "../validering.ts";
import {DigisosContext} from "./DigisosContext.ts";
import {SupportedLanguage} from "../i18n/common.ts";
import {useGetSessionInfo} from "../../generated";

interface Props {
    children: ReactNode;
    locale: SupportedLanguage;
}

export const DigisosContextProvider = ({children, locale}: Props) => {
    const [state, dispatch] = useReducer(valideringsReducer, initialValideringState);

    const {data: sessionInfo} = useGetSessionInfo({query: {retry: 0, throwOnError: true}});

    if (!sessionInfo) return null;

    return (
        <DigisosContext.Provider
            value={{
                validering: {
                    state,
                    dispatch,
                },
                sessionInfo: sessionInfo,
                locale,
            }}
        >
            {children}
        </DigisosContext.Provider>
    );
};
