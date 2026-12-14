"use client"; // useActionState er en hook -> kører i browseren

import { useActionState } from "react";
import { FaArrowRight } from "react-icons/fa";
import { subscribe } from "../../lib/api/newsletter";
import { validityProps } from "../../lib/validity";

// [UDTRÆK-KOMPONENT] Newsletter – blåt bånd med tilmelding til nyhedsbrev (sender emailen til API'et)
// TRÆK SAMMEN MED: lib/api/newsletter.js (subscribe) · lib/api/post.js · lib/validity.js (dansk pop-up) · bruges af app/page.js
export default function Newsletter() {
    // state = { done } eller { error } fra subscribe; pending = true mens API'et svarer
    const [state, formAction, pending] = useActionState(subscribe, {});

    return (
        <section className="bg-slate-600 px-4 py-12 text-white">
            <div className="container mx-auto flex max-w-5xl flex-col items-center gap-6 md:flex-row md:justify-between">
                <h2 className="text-lg font-bold leading-snug md:max-w-xs">
                    Tilmeld dig vores nyhedsbrev og hold dig opdateret på boligmarkedet
                </h2>
                <div className="w-full md:max-w-sm">
                    {/* efter succes erstattes formularen af en tak-besked */}
                    {state.done ? (
                        <p role="status" className="bg-white px-4 py-3 text-xs text-[#162A41]">
                            Tak for din tilmelding!
                        </p>
                    ) : (
                        <form action={formAction} className="flex bg-white">
                            <input
                                name="email"
                                type="email"
                                required
                                aria-label="Email"
                                placeholder="Indtast din email adresse"
                                className="min-w-0 flex-1 px-4 py-3 text-xs text-[#162A41]"
                                {...validityProps("Indtast en gyldig email")}
                            />
                            <button type="submit" disabled={pending} aria-label="Tilmeld" className="px-4 text-[#162A41] disabled:opacity-50">
                                <FaArrowRight />
                            </button>
                        </form>
                    )}
                    {/* role="alert": skærmlæsere oplyser fejlen med det samme */}
                    {state.error && (
                        <p role="alert" className="mt-2 text-xs text-red-200">
                            {state.error}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}
