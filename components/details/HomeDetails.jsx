import Image from "next/image";
import { FaInstagram, FaLinkedinIn, FaPaperPlane, FaPhoneAlt, FaSkype } from "react-icons/fa";
import { LuImage, LuLayers, LuMapPin } from "react-icons/lu";
import { homeImageUrl } from "../../lib/api/images";
import { FavoriteButton, ViewerTrigger } from "../viewer/HomeViewer";

const formatNumber = (value) => value.toLocaleString("da-DK");
const kr = (value) => (value ? `Kr. ${formatNumber(value)}` : "-");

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

export default function HomeDetails({ home }) {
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

                <div className="mt-5 grid gap-6 sm:grid-cols-3">
                    {columns.map((items, i) => (
                        <FactColumn key={i} items={items} />
                    ))}
                </div>
                <p className="mt-4 text-center text-xs text-gray-500">...</p>
            </div>

            <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1.37fr] md:gap-[30px]">
                <div>
                    <h2 className="text-base font-medium text-[#162A41]">Beskrivelse</h2>
                    <p className="mt-4 whitespace-pre-line text-xs leading-5 text-gray-700">
                        {home.description.replaceAll("\\n", "\n")}
                    </p>
                </div>

                {home.agent && (
                    <div className="min-w-0">
                        <h2 className="text-base font-medium text-[#162A41]">Ansvarlig mægler</h2>
                        <div className="mt-4 flex flex-col gap-5 border border-gray-200 bg-white p-6 sm:flex-row">
                            <div className="relative h-[167px] w-[167px] shrink-0">
                                <Image
                                    src={homeImageUrl(home.agent.image.path)}
                                    alt={home.agent.name}
                                    fill
                                    sizes="167px"
                                    className="object-cover"
                                />
                                <div className="absolute bottom-3 left-0 flex gap-4 bg-[#162A41] px-3 py-2 text-xs text-white">
                                    <FaInstagram />
                                    <FaLinkedinIn />
                                    <FaSkype />
                                </div>
                            </div>
                            <div className="min-w-0 self-center">
                                <h3 className="text-sm font-medium text-[#162A41]">{home.agent.name}</h3>
                                <p className="mt-1 text-xs text-gray-500">{home.agent.title}</p>
                                <hr className="my-3 w-8 border-gray-300" />
                                <p className="flex items-center gap-3 text-xs text-[#162A41]">
                                    <FaPhoneAlt className="shrink-0" /> {home.agent.phone}
                                </p>
                                <p className="mt-2 flex items-center gap-3 text-xs text-[#162A41]">
                                    <FaPaperPlane className="shrink-0" />
                                    <span className="min-w-0 whitespace-nowrap">{home.agent.email}</span>
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
