// Boliger-siden: henter alle boliger på serveren og sender dem til HomesBrowser (filtre + kort)
import { Suspense } from "react"; // viser evt. fallback mens klient-delen loader
import PageHero from "../../components/hero/PageHero";
import HomesBrowser from "../../components/featured/HomesBrowser";
import { getHomes } from "../../lib/api/homes";

export default async function Boliger() {
    const homes = await getHomes(); // alle boliger fra API'et

    return (
        <>
            <PageHero title="Boliger til salg" />
            {/* Suspense kræves fordi HomesBrowser læser søge-parametre (useSearchParams) */}
            <Suspense>
                <HomesBrowser homes={homes} />
            </Suspense>
        </>
    );
}
