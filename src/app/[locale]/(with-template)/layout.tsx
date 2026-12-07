import DekoratorSprak from "./DekoratorSprak.tsx";

export default function Layout({children}: {children: React.ReactNode}) {
    return (
        <>
            <DekoratorSprak />
            {children}
        </>
    );
}
