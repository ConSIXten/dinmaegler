import { Suspense } from "react";
import PageHero from "../../components/hero/PageHero";
import HomesBrowser from "../../components/featured/HomesBrowser";
import { getHomes } from "../../lib/api/homes";

export default async function Boliger() {
    const homes = await getHomes();

    return (
        <>
            <PageHero title="Boliger til salg" />
            <Suspense>
                <HomesBrowser homes={homes} />
            </Suspense>
        </>
    );
}
