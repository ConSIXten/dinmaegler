import { Suspense } from "react";
import { notFound } from "next/navigation";
import DetailsHero from "../../../components/hero/DetailsHero";
import HomeDetails from "../../../components/details/HomeDetails";
import { HomeViewerProvider } from "../../../components/viewer/HomeViewer";
import { getHome, getHomes } from "../../../lib/api/homes";

export async function generateStaticParams() {
    const homes = await getHomes();
    return homes.map((home) => ({ slug: home.slug }));
}

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const home = await getHome(slug);
    return { title: home ? `${home.address1}, ${home.postalcode} ${home.city}` : "Bolig ikke fundet" };
}

async function HomeContent({ params }) {
    const { slug } = await params;
    const home = await getHome(slug);
    if (!home) notFound();

    return (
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
    return (
        <Suspense fallback={<div className="h-[780px] w-full bg-[#162A41]" />}>
            <HomeContent params={params} />
        </Suspense>
    );
}
