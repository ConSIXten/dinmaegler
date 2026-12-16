"use server"; // koden kører kun på serveren

import { post } from "./post";
import { parseForm, subscribeSchema } from "../schemas";

// [UDTRÆK-FUNKTION] subscribe – server action til nyhedsbrevet: zod tjekker emailen, derefter tilmeldes den i API'et (POST /subscribers)
// returnerer { done: true } eller { error } – bruges som action i components/newsletter/Newsletter.jsx
// TRÆK SAMMEN MED: lib/schemas.js (subscribeSchema + parseForm) · lib/api/post.js (post + danske fejlbeskeder)
export async function subscribe(_, formData) {
    const { data: input, error: invalid } = parseForm(subscribeSchema, formData);
    if (invalid) return { error: invalid };
    const { error } = await post("/subscribers", input);
    return error ? { error } : { done: true };
}
