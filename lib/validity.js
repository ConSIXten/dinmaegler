// [UDTRÆK-FUNKTION] validityProps – props til et <input> så browserens valideringspop-up er på dansk
// error = teksten når feltet er ugyldigt (for kort, forkert format); tomt felt får altid "Udfyld dette felt"
// bruges af: components/auth/AuthForm.jsx · components/newsletter/Newsletter.jsx
export const validityProps = (error) => ({
    onInvalid: (e) => e.target.setCustomValidity(e.target.validity.valueMissing ? "Udfyld dette felt" : (error ?? "Feltet er ugyldigt")),
    onInput: (e) => e.target.setCustomValidity(""), // nulstil, ellers kan formularen aldrig sendes
});
