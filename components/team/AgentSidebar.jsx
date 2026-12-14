import { FaSearch } from "react-icons/fa";

// [UDTRÆK-KOMPONENT] AgentSidebar – højre kolonne: søgeboks (sender ?q= til /boliger) og mørk "ring til os"-boks
// teksterne er på engelsk som i designet; søgeformularen virker som SearchForm på forsiden
// TRÆK SAMMEN MED: components/featured/HomesBrowser.jsx (læser ?q=) · bruges af app/maeglere/[slug]/page.js
export default function AgentSidebar() {
    return (
        <aside className="space-y-4">
            {/* GET-formular: ingen JS nødvendig */}
            <form action="/boliger" className="bg-blue-50 p-5">
                <h2 className="border-b border-blue-100 pb-3 text-sm font-medium text-[#162A41]">Search Property</h2>
                <div className="relative mt-4">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-500" aria-hidden="true" />
                    <input name="q" type="search" aria-label="Search" placeholder="Search" className="w-full border border-gray-200 bg-white py-1.5 pl-8 pr-2 text-[11px]" />
                </div>
            </form>
            <div className="bg-[#162A41] px-6 py-12 text-center text-white">
                <p className="text-lg font-medium leading-snug">
                    Find The Best Property
                    <br />
                    For Rent Or Buy
                </p>
                <hr className="mx-auto my-4 w-10 border-white" />
                <p className="text-xs">Call Us Now</p>
                <a href="tel:+00123456789" className="mt-1 block text-lg font-medium">
                    +00 123 456 789
                </a>
            </div>
        </aside>
    );
}
