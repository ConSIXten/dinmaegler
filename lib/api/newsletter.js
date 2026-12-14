"use server"; // koden kører kun på serveren

import { post } from "./post";

// [UDTRÆK-FUNKTION] subscribe – server action til nyhedsbrevet: tilmelder emailen i API'et (POST /subscribers)
// returnerer { done: true } eller { error } – bruges som action i components/newsletter/Newsletter.jsx
// TRÆK SAMMEN MED: lib/api/post.js (post + danske fejlbeskeder)
export async function subscribe(_, formData) {
    const { error } = await post("/subscribers", { email: formData.get("email") });
    return error ? { error } : { done: true };
}
