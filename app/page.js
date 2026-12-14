// Forsiden: sætter sektioner sammen – hver sektion er sin egen komponent
import Hero from "../components/hero/Hero";
import About from "../components/about/About";
import InfoCards from "../components/cards/InfoCards";
import FeaturedHomes from "../components/featured/FeaturedHomes";
import Newsletter from "../components/newsletter/Newsletter";
import Team from "../components/team/Team";
import AppPromo from "../components/promo/AppPromo";

export default function Home() {
  return (
    <>
      {/* søgefelt øverst */}
      <Hero />
      {/* om os + tal */}
      <About />
      {/* tre infobokse */}
      <InfoCards />
      {/* 4 udvalgte boliger */}
      <FeaturedHomes />
      {/* nyhedsbrev (sender til API'et) */}
      <Newsletter />
      {/* tre mæglere */}
      <Team />
      {/* app-bånd (knapper uden funktion) */}
      <AppPromo />
    </>
  );
}
