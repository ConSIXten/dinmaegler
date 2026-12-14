"use client"; // useActionState er en hook -> kører i browseren

import { useActionState } from "react";
import { sendMessage } from "../../lib/api/messages";
import { validityProps } from "../../lib/validity";

// [UDTRÆK-KOMPONENT] Field – label + input (eller textarea via as="textarea"); genbruger det brugeren skrev ved fejl (state)
// props: label, name, state (fra useActionState), as, + alle almindelige input-props
// bruges af: ContactForm (denne fil)
function Field({ label, name, state, as: Tag = "input", ...props }) {
    return (
        <div>
            <label htmlFor={name} className="block text-xs text-[#162A41]">
                {label}
            </label>
            <Tag
                id={name}
                name={name}
                required
                defaultValue={state[name]}
                className="mt-1 w-full border border-gray-200 px-3 py-2 text-xs"
                {...validityProps()}
                {...props}
            />
        </div>
    );
}

// [UDTRÆK-KOMPONENT] ContactForm – "Kontakt {navn}": navn, email, emne og besked sendes til API'et; efter succes vises en tak-besked
// props: agent (bruges til overskrift og som modtager)
// TRÆK SAMMEN MED: Field (denne fil) · lib/api/messages.js (sendMessage) · lib/api/post.js · lib/validity.js (dansk pop-up) · bruges af app/maeglere/[slug]/page.js
export default function ContactForm({ agent }) {
    // state = { done } eller { error + felter } fra sendMessage; pending = true mens API'et svarer
    const [state, formAction, pending] = useActionState(sendMessage, {});

    // efter succes erstattes formularen af en tak-besked
    if (state.done)
        return (
            <p role="status" className="border border-gray-200 p-6 text-xs text-[#162A41]">
                Tak! Din besked er sendt til {agent.name}.
            </p>
        );

    return (
        <form action={formAction} className="border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-[#162A41]">Kontakt {agent.name}</h3>
            <div className="mb-5 mt-2 h-0.5 w-8 bg-[#162A41]" />
            {/* mægleren sendes med som skjult felt */}
            <input type="hidden" name="agent" value={agent.name} />
            <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Navn" name="name" state={state} placeholder="Indtast navn" />
                    <Field label="Email" name="email" type="email" state={state} placeholder="Indtast email" {...validityProps("Indtast en gyldig email")} />
                </div>
                <Field label="Emne" name="subject" state={state} placeholder="Hvad drejer din henvendelse sig om?" />
                <Field label="Besked" name="message" as="textarea" rows={5} state={state} placeholder="Skriv din besked her..." />
            </div>
            {/* role="alert": skærmlæsere oplyser fejlen med det samme */}
            {state.error && (
                <p role="alert" className="mt-4 text-xs text-red-600">
                    {state.error}
                </p>
            )}
            <button type="submit" disabled={pending} className="mt-5 bg-[#162A41] px-6 py-2.5 text-xs text-white disabled:opacity-50">
                {pending ? "Sender ..." : "Send besked"}
            </button>
        </form>
    );
}
