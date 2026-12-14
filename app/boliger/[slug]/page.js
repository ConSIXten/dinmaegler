// Detaljeside: /boliger/[slug] – [slug] er adressen i URL'en, fx /boliger/haraldsborgvej-143
import { Suspense } from "react";
import { notFound } from "next/navigation"; // viser 404-siden
import DetailsHero from "../../../components/hero/DetailsHero";
import HomeDetails from "../../../components/details/HomeDetails";
import { HomeViewerProvider } from "../../../components/viewer/HomeViewer";
import { getHome, getHomes } from "../../../lib/api/homes";

// bygger alle detaljesider på forhånd (hurtigere) – én slug pr. bolig
export async function generateStaticParams() {
    return (await getHomes()).map((home) => ({ slug: home.slug }));
}

// sætter fanetitlen til boligens adresse
export async function generateMetadata({ params }) {
    const home = await getHome((await params).slug);
    return { title: home ? `${home.address1}, ${home.postalcode} ${home.city}` : "Bolig ikke fundet" };
}

// henter boligen og viser siden; ukendt slug -> 404
async function HomeContent({ params }) {
    const home = await getHome((await params).slug); // params er et Promise i Next 16
    if (!home) notFound();

    return (
        // Provider deler billed-overlayet mellem hero og detaljer
        <HomeViewerProvider
            address={home.address1}
            images={home.images}
            floorplan={home.floorplan}
            lat={home.lat}
            long={home.long}
        >
            <DetailsHero home={home} />
            <HomeDetails home={home} />
        </HomeViewerProvider>
    );
}

export default function BoligDetaljer({ params }) {
    // fallback (mørk blok i hero-højde) vises mens boligen hentes
    return (
        <Suspense fallback={<div className="h-[780px] w-full bg-[#162A41]" />}>
            <HomeContent params={params} />
        </Suspense>
    );
}
