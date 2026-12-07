"use client";
import {useRouter} from "next/navigation";
import digisosConfig from "../../config.ts";
import {useEffect, useState} from "react";
import getLogger from "@log/logger";
import {getSessionInfo} from "../../../generated";

type SessionResponse = {session: {active?: boolean}};

/**
 * - "avvist": en redirect til login eller logout er startet. Ikke vis innhold eller hent data.
 */
export type Sesjonsstatus = "sjekker" | "godkjent" | "avvist";

const {
    dekoratorLoginBaseUrl,
    dekorator: {dekoratorApiBaseUrl, logoutRedirectUrl},
} = digisosConfig;
const sessionUrl = `${dekoratorLoginBaseUrl}/oauth2/session`;
const loginUrl = `${dekoratorLoginBaseUrl}/oauth2/login`;
const authApiUrl = `${dekoratorApiBaseUrl}/auth`;

export const handleSessionCheck = async (router: ReturnType<typeof useRouter>): Promise<Sesjonsstatus> => {
    const redirectUrl = `${loginUrl}?redirect=${window.location.href}`;

    try {
        const response = await fetch(sessionUrl, {method: "get", credentials: "include"});

        if (response.status === 401) {
            router.replace(redirectUrl);
            return "avvist";
        }

        // Andre statuser enn 200 og 401 slipper brukeren videre, som før.
        if (response.status !== 200) return "godkjent";

        try {
            const {
                session: {active},
            }: SessionResponse = await response.json();
            if (active === false) {
                router.replace(redirectUrl);
                return "avvist";
            }
        } catch (error) {
            getLogger().error(error);
        }

        const [dekoratorSession, soknadSession] = await Promise.all([
            fetch(authApiUrl, {method: "get", credentials: "include"}),
            getSessionInfo(),
        ]);

        if (!dekoratorSession.ok) {
            getLogger().error(
                `Failed to fetch dekorator session from ${authApiUrl}: ${dekoratorSession.status} ${dekoratorSession.statusText}`
            );
            return "godkjent";
        }

        const {userId}: {userId: string} = await dekoratorSession.json();
        if (userId !== soknadSession.personId) {
            getLogger().warn(
                `Dekorator userId does not match soknad session personId. ${!userId ? "No userId from dekorator session" : ""}`
            );
            router.replace(logoutRedirectUrl ?? "");
            return "avvist";
        }

        return "godkjent";
    } catch (error) {
        getLogger().error(error);
        return "godkjent";
    }
};

const isEnabled = () => ["prod", "preprod", "dev"].includes(process.env.NEXT_PUBLIC_DIGISOS_ENV!);

const useDecoratorLogin = (): {status: Sesjonsstatus} => {
    const router = useRouter();
    const [status, setStatus] = useState<Sesjonsstatus>(isEnabled() ? "sjekker" : "godkjent");

    useEffect(() => {
        if (!isEnabled()) return;
        handleSessionCheck(router).then(setStatus);
    }, []);

    return {status};
};

export default useDecoratorLogin;
