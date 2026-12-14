// [UDTRÆK-KOMPONENT] SocialLogin – "Log ind med"-knapper (Google/Facebook/Twitter). Kun design: knapperne har ingen funktion
// TRÆK SAMMEN MED: components/auth/AuthForm.jsx (vises via extra-prop) · app/login/page.js (sender <SocialLogin /> ind som extra)

// DATA: udbydere og deres farver – tilføj/ændr her
const providers = [
    { name: "Google", color: "bg-[#dd4b39]" },
    { name: "Facebook", color: "bg-[#3b5998]" },
    { name: "Twitter", color: "bg-[#162A41]" },
];

export default function SocialLogin() {
    return (
        <div className="mt-6">
            <p className="text-xs text-[#162A41]">Log ind med</p>
            {/* type="button": må aldrig sende formularen */}
            <div className="mt-2 grid grid-cols-3 gap-3">
                {providers.map(({ name, color }) => (
                    <button key={name} type="button" className={`${color} py-2 text-xs font-medium text-white`}>
                        {name}
                    </button>
                ))}
            </div>
        </div>
    );
}
