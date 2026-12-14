import Link from "next/link";
import PageHero from "../../components/hero/PageHero";
import AuthForm from "../../components/auth/AuthForm";
import SocialLogin from "../../components/auth/SocialLogin";
import { login } from "../../lib/api/auth";

export const metadata = { title: "Log ind" };

// Login-siden – TRÆK SAMMEN MED: components/auth/AuthForm.jsx · components/auth/SocialLogin.jsx · components/hero/PageHero.jsx · lib/api/auth.js (login)
// DATA: felterne i login-formularen
const fields = [
    { name: "email", label: "Email", type: "email", autoComplete: "email", error: "Indtast en gyldig email", placeholder: "Email" },
    { name: "password", label: "Password", type: "password", autoComplete: "current-password", placeholder: "Password" },
];

export default function LoginPage() {
    return (
        <>
            <PageHero title="Log ind" />
            <section className="px-4 py-16">
                <AuthForm
                    title="Log ind på din konto"
                    action={login}
                    fields={fields}
                    submitLabel="Log ind"
                    extra={<SocialLogin />}
                    footer={
                        <>
                            Har du ikke en konto?{" "}
                            <Link href="/opret" className="text-blue-500">
                                Opret bruger.
                            </Link>
                        </>
                    }
                />
            </section>
        </>
    );
}
