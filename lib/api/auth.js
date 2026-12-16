"use server"; // alle exports er server actions: koden kører kun på serveren (token når aldrig browserens JS)

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { post } from "./post";
import { loginSchema, parseForm, registerSchema, sessionSchema } from "../schemas";

// TRÆK SAMMEN MED (hele filen): lib/schemas.js (zod-regler + parseForm) · lib/api/post.js (post + danske fejlbeskeder) · lib/session.js (læser cookien "name") · components/auth/AuthForm.jsx (bruger login/register)
//   · components/header/AuthLink.jsx (bruger logout) · app/login/page.js + app/opret/page.js

// [UDTRÆK-FUNKTION] startSession – tjekker API-svaret (zod) og gemmer token + navn i httpOnly-cookies (JS i browseren kan ikke læse dem)
// bruges af: login (denne fil) · cookien "name" læses af lib/session.js
async function startSession(user) {
    const { accessToken, name, validUntil } = sessionSchema.parse(user); // kaster fejl hvis API'ets svar har en anden form
    const jar = await cookies();
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // kun https i produktion
        sameSite: "lax", // beskytter mod CSRF
        path: "/",
        expires: new Date(validUntil), // cookien udløber sammen med tokenet
    };
    jar.set("token", accessToken, options);
    jar.set("name", name, options);
}

// [UDTRÆK-FUNKTION] login – server action til AuthForm: (forrige state, formData) -> { error } eller redirect
// bruger: post + startSession (denne fil) · bruges af app/login/page.js og register
export async function login(_, formData) {
    const { data: input, error: invalid, values } = parseForm(loginSchema, formData); // zod tjekker før API-kaldet
    if (invalid) return { error: invalid, ...values };
    const { data, error } = await post("/auth/login", input);
    if (error) return { error, email: input.email }; // email returneres så feltet ikke tømmes
    await startSession(data.user);
    redirect("/"); // redirect kaster internt – derfor ikke i try/catch
}

// [UDTRÆK-FUNKTION] register – zod tjekker felterne (inkl. at passwords er ens), opretter brugeren og logger straks ind
// bruger: post + login (denne fil) · bruges af app/opret/page.js
export async function register(_, formData) {
    const { data: input, error: invalid, values } = parseForm(registerSchema, formData);
    if (invalid) return { error: invalid, ...values }; // tjek FØR API-kald
    const { name, email, password } = input; // confirm sendes ikke til API'et
    const { error } = await post("/auth/register", { name, email, password });
    if (error) return { error, name, email };
    return login(_, formData);
}

// [UDTRÆK-FUNKTION] logout – sletter cookies og går til forsiden
// bruges af: components/header/AuthLink.jsx
export async function logout() {
    const jar = await cookies();
    jar.delete("token");
    jar.delete("name");
    redirect("/");
}
