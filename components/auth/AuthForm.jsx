"use client"; // useActionState er en hook -> kører i browseren

import { useActionState } from "react";
import { validityProps } from "../../lib/validity";

// [UDTRÆK-KOMPONENT] AuthForm – generisk formular-kort til login og opret bruger
// props: title, action (server action), fields [{ name, label, type, autoComplete, error }], submitLabel, extra (valgfrit, under knappen), footer (valgfrit link)
// error = dansk tekst i browserens pop-up når feltet er ugyldigt (fx for kort password)
// TRÆK SAMMEN MED: lib/api/auth.js (login/register sendes ind som action) · lib/validity.js (dansk pop-up) · app/login/page.js + app/opret/page.js (bruger den) · components/auth/SocialLogin.jsx (valgfri extra)
export default function AuthForm({ title, action, fields, submitLabel, extra, footer }) {
    // state = det action returnerer ({ error, email ... }); pending = true mens API'et svarer
    const [state, formAction, pending] = useActionState(action, {});

    return (
        <div className="mx-auto w-full max-w-md bg-white p-8 shadow-md">
            <h2 className="text-center text-lg font-medium text-[#162A41]">{title}</h2>
            <form action={formAction} className="mt-6 space-y-4">
                {/* ét label + input pr. felt; defaultValue genbruger det brugeren skrev ved fejl */}
                {fields.map(({ name, label, error, ...input }) => (
                    <div key={name}>
                        <label htmlFor={name} className="block text-xs text-[#162A41]">
                            {label}
                        </label>
                        <input
                            id={name}
                            name={name}
                            required
                            defaultValue={state[name]}
                            {...validityProps(error)} // dansk pop-up i stedet for browserens sprog
                            className="mt-1 w-full border border-gray-200 px-3 py-2 text-xs"
                            {...input}
                        />
                    </div>
                ))}
                {/* role="alert": skærmlæsere oplyser fejlen med det samme */}
                {state.error && (
                    <p role="alert" className="text-xs text-red-600">
                        {state.error}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={pending}
                    className="w-full bg-[#162A41] py-2 text-xs text-white disabled:opacity-50"
                >
                    {pending ? "Vent ..." : submitLabel}
                </button>
            </form>
            {extra}
            <p className="mt-6 text-center text-xs text-gray-700">{footer}</p>
        </div>
    );
}
