import { LuImage, LuLayers, LuMapPin } from "react-icons/lu";
import AgentCard from "../cards/AgentCard";
import { FavoriteButton, ViewerTrigger } from "../viewer/HomeViewer";
import { formatNumber } from "../../lib/format";

// [UDTRÆK-FUNKTION] kr – "Kr. 1.000" eller "-" hvis værdien mangler
// bruges af: HomeDetails (denne fil) · bruger lib/format.js
const kr = (value) => (value ? `Kr. ${formatNumber(value)}` : "-");

// [UDTRÆK-KOMPONENT] FactColumn – kolonne med label/værdi-rækker (props: items = [[label, værdi], ...])
// bruges af: HomeDetails (denne fil)
function FactColumn({ items }) {
    return (
        <dl className="space-y-1.5 text-[11px]">
            {items.map(([label, value]) => (
                <div key={label} className="flex gap-4">
                    <dt className="w-24 shrink-0 text-[#162A41]">{label}:</dt>
                    <dd className="text-[#162A41]">{value}</dd>
                </div>
            ))}
        </dl>
    );
}

// [UDTRÆK-KOMPONENT] HomeDetails – adresse/pris-række, fakta i 3 kolonner, beskrivelse og mægler
// TRÆK SAMMEN MED: FactColumn + kr (denne fil) · components/cards/AgentCard.jsx · components/viewer/HomeViewer.jsx (ViewerTrigger, FavoriteButton) · lib/format.js · app/boliger/[slug]/page.js
export default function HomeDetails({ home }) {
    // DATA: fakta grupperet i 3 kolonner – "-" hvis feltet mangler
    const columns = [
        [
            ["Boligareal", `${home.livingspace} m²`],
            ["Grundareal", home.lotsize ? `${formatNumber(home.lotsize)} m²` : "-"],
            ["Rum/værelser", home.rooms],
        ],
        [
            ["Kælder", home.basementsize ? `${home.basementsize} m²` : "-"],
            ["Byggeår", home.built ?? "-"],
            ["Ombygget", home.remodel ?? "-"],
            ["Energimærke", home.energylabel],
        ],
        [
            ["Udbetaling", kr(home.payment)],
            ["Brutto ex ejerudgift", kr(home.gross)],
            ["Netto ex ejerudgift", kr(home.netto)],
            ["Ejerudgifter", kr(home.cost)],
        ],
    ];

    return (
        <section className="mx-auto max-w-[812px] px-4 py-10">
            <div className="mx-auto max-w-[660px]">
                <div className="flex items-center justify-between gap-4 border-b border-gray-200 pb-4">
                    <div className="text-sm font-medium leading-6 text-[#162A41]">
                        <p>{home.address1}</p>
                        <p>
                            {home.postalcode} {home.city}
                        </p>
                    </div>
                    {/* ikoner åbner overlay i hver sin visning; hjertet gemmer favorit */}
                    <div className="hidden items-center gap-5 text-2xl text-[#162A41] sm:flex">
                        <ViewerTrigger mode="images" label="Billeder">
                            <LuImage strokeWidth={1.25} />
                        </ViewerTrigger>
                        <ViewerTrigger mode="floorplan" label="Plantegning">
                            <LuLayers strokeWidth={1.25} />
                        </ViewerTrigger>
                        <ViewerTrigger mode="map" label="Kort">
                            <LuMapPin strokeWidth={1.25} />
                        </ViewerTrigger>
                        <FavoriteButton />
                    </div>
                    <p className="text-xl font-medium text-[#162A41]">Kr. {formatNumber(home.price)}</p>
                </div>

                {/* én FactColumn pr. gruppe */}
                <div className="mt-5 grid gap-6 sm:grid-cols-3">
                    {columns.map((items, i) => (
                        <FactColumn key={i} items={items} />
                    ))}
                </div>
                <p className="mt-4 text-center text-xs text-gray-500">...</p>
            </div>

            {/* venstre: beskrivelse, højre: mægler (forholdet 1 : 1.37 matcher designet) */}
            <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1.37fr] md:gap-[30px]">
                <div>
                    <h2 className="text-base font-medium text-[#162A41]">Beskrivelse</h2>
                    {/* API'et sender "\n" som tekst – gøres til rigtige linjeskift; whitespace-pre-line viser dem */}
                    <p className="mt-4 whitespace-pre-line text-xs leading-5 text-gray-700">
                        {home.description.replaceAll("\\n", "\n")}
                    </p>
                </div>

                {home.agent && (
                    <div className="min-w-0">
                        <h2 className="text-base font-medium text-[#162A41]">Ansvarlig mægler</h2>
                        <AgentCard agent={home.agent} />
                    </div>
                )}
            </div>
        </section>
    );
}
