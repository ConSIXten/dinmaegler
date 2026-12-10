import Hero from "../components/hero/Hero";
import About from "../components/about/About";
import InfoCards from "../components/cards/InfoCards";
import FeaturedHomes from "../components/featured/FeaturedHomes";
import "../app/globals.css";


export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <InfoCards />
      <FeaturedHomes />
    </>
  );
}
