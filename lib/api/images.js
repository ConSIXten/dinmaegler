// [UDTRÆK-FUNKTION] homeImageUrl – bygger den fulde billed-URL ud fra stien som API'et returnerer
// TRÆK SAMMEN MED: next.config.ts (images.remotePatterns skal tillade adressen) · bruges af HomeCard, HomeDetails, DetailsHero, HomeViewer
export const homeImageUrl = (path) => `https://dinmaegler.up.railway.app/file-bucket${path}`;
