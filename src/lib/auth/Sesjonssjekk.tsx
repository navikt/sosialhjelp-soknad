"use client";
import {createContext, useContext} from "react";
import useDecoratorLogin, {Sesjonsstatus} from "../hooks/auth/useDecoratorLogin.ts";

const SesjonsstatusContext = createContext<Sesjonsstatus | null>(null);

/**
 * Kjører innloggingssjekken én gang for hele appen og deler svaret med sidene.
 * Skjuler ingenting selv: hver side bestemmer om den skal vente på "godkjent".
 */
export const Sesjonssjekk = ({children}: {children: React.ReactNode}) => {
    const {status} = useDecoratorLogin();
    return <SesjonsstatusContext.Provider value={status}>{children}</SesjonsstatusContext.Provider>;
};

/**
 * Sider med sensitive data skal ikke rendre innhold eller hente data før status er "godkjent".
 * "avvist" betyr at en redirect til login eller logout er startet.
 */
export const useSesjonsstatus = (): Sesjonsstatus => {
    const status = useContext(SesjonsstatusContext);
    if (status === null) throw new Error("useSesjonsstatus må brukes innenfor <Sesjonssjekk>");
    return status;
};
