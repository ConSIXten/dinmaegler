"use server"; // koden kører kun på serveren

import { post } from "./post";

// [UDTRÆK-FUNKTION] sendMessage – server action til kontaktformularen: sender beskeden til API'et (POST /messages)
// returnerer { done: true } eller { error + de udfyldte felter, så teksten ikke går tabt }
// API'et har ikke noget felt til modtageren, derfor sættes mægleren bag på emnet
// TRÆK SAMMEN MED: lib/api/post.js (post + danske fejlbeskeder) · components/forms/ContactForm.jsx (bruger den som action)
export async function sendMessage(_, formData) {
    const { name, email, subject, message, agent } = Object.fromEntries(formData);
    const { error } = await post("/messages", { name, email, subject: `${subject} (til ${agent})`, message });
    return error ? { error, name, email, subject, message } : { done: true };
}
