import {redirect} from "next/navigation";
import NySoknadInnhold from "./NySoknadInnhold";
import StartSoknadKnapp from "./StartSoknadKnapp";
import {getFlag, getToggles} from "../../../../featuretoggles/unleash";
import {SoknadSide} from "../../../../components/SoknadSide";

const Page = async () => {
    const toggles = await getToggles();
    const nyIntroside = getFlag("sosialhjelp.soknad.nyIntroside", toggles).enabled;
    if (!nyIntroside) {
        redirect("/");
    }

    return (
        <SoknadSide showCode={true}>
            <NySoknadInnhold />
            <StartSoknadKnapp />
        </SoknadSide>
    );
};

export default Page;
