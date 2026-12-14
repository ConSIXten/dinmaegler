// [UDTRÆK-FUNKTION] formatNumber – gør et tal dansk læseligt (1234567 -> "1.234.567")
// bruges af: components/cards/HomeCard.jsx · components/details/HomeDetails.jsx · components/featured/HomesBrowser.jsx
export const formatNumber = (value) => value.toLocaleString("da-DK");
