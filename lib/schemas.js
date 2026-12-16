import { z } from "zod";

// ét sted for ALLE valideringsregler (zod) – bruges af server actions i lib/api/*.js
// TRÆK SAMMEN MED (hele filen): npm i zod · lib/api/auth.js · lib/api/newsletter.js · lib/api/messages.js

// DATA: genbrugte felt-regler med danske fejlbeskeder – ret teksterne her
const email = z.email("Indtast en gyldig email");
const name = z.string().trim().min(2, "Navn skal være mindst 2 tegn");
const password = z.string().min(6, "Password skal være mindst 6 tegn");

// [UDTRÆK-KOMPONENT] skemaer – ét pr. formular; z.object beskriver felterne, .refine tilføjer regler på tværs af felter
export const loginSchema = z.object({ email, password: z.string().min(1, "Udfyld password") }); // login tjekker ikke længden
export const registerSchema = z
    .object({ name, email, password, confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: "Adgangskoderne er ikke ens", path: ["confirm"] });
export const subscribeSchema = z.object({ email });
export const messageSchema = z.object({
    name,
    email,
    subject: z.string().trim().min(2, "Emne skal være mindst 2 tegn"),
    message: z.string().trim().min(2, "Besked skal være mindst 2 tegn"),
    agent: z.string(), // sendes med som skjult felt
});

// [UDTRÆK-KOMPONENT] sessionSchema – tjekker at API'ets login-svar har den form vi forventer, før cookies sættes (kaster fejl hvis ikke)
export const sessionSchema = z.object({ accessToken: z.string(), name: z.string(), validUntil: z.number() });

// [UDTRÆK-FUNKTION] parseForm – validerer formData mod et skema
// returnerer { data } (rensede værdier) eller { error: første fejlbesked, values: det brugeren skrev }
// values indeholder aldrig adgangskoder, så de ikke sendes tilbage til formularen
export function parseForm(schema, formData) {
    const result = schema.safeParse(Object.fromEntries(formData));
    if (result.success) return { data: result.data };
    const values = Object.fromEntries([...formData].filter(([key]) => !/password|confirm|^\$/.test(key)));
    return { error: result.error.issues[0].message, values };
}
