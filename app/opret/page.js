import Link from "next/link";
import PageHero from "../../components/hero/PageHero";
import AuthForm from "../../components/auth/AuthForm";
import { register } from "../../lib/api/auth";

export const metadata = { title: "Opret bruger" };

// Opret-siden – TRÆK SAMMEN MED: components/auth/AuthForm.jsx · components/hero/PageHero.jsx · lib/api/auth.js (register)
// DATA: felterne i opret-formularen ("confirm" tjekkes mod "password" i register og sendes ikke til API'et)
const fields = [
    { name: "name", label: "Navn", type: "text", autoComplete: "name", minLength: 2, error: "Navn skal være mindst 2 tegn", placeholder: "Navn" },
    { name: "email", label: "Email", type: "email", autoComplete: "email", error: "Indtast en gyldig email", placeholder: "Email" },
    { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 6, error: "Password skal være mindst 6 tegn", placeholder: "Password" },
    { name: "confirm", label: "Bekræft password", type: "password", autoComplete: "new-password", placeholder: "Bekræft password" },
];

export default function OpretPage() {
    return (
        <>
            <PageHero title="Opret bruger" />
            <section className="px-4 py-16">
                <AuthForm
                    title="Opret din konto"
                    action={register}
                    fields={fields}
                    submitLabel="Opret bruger"
                    footer={
                        <>
                            Har du allerede en konto?{" "}
                            <Link href="/login" className="text-blue-500">
                                Log ind.
                            </Link>
                        </>
                    }
                />
            </section>
        </>
    );
}
