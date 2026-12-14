import { cookies } from "next/headers";

// [UDTRÆK-FUNKTION] getUserName – navnet på den loggede bruger (fra cookie) eller undefined hvis ikke logget ind
// TRÆK SAMMEN MED: lib/api/auth.js (startSession sætter cookien "name") · components/header/AuthLink.jsx (bruger den)
export async function getUserName() {
    return (await cookies()).get("name")?.value;
}
