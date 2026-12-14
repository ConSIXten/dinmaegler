// [UDTRÆK-KOMPONENT] PageHero – simpelt mørkt sidebanner med en titel (props: title)
// bruges af: app/boliger/page.js · app/login/page.js · app/opret/page.js · app/maeglere/page.js
export default function PageHero({ title }) {
    return (
        <section className="bg-[#162A41] py-8 text-center">
            <h1 className="text-3xl font-bold text-white">{title}</h1>
        </section>
    );
}
