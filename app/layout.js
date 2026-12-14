// Layout: omslutter ALLE sider – header og footer vises overalt, {children} er den aktuelle side
import "./globals.css"; // globale styles (Tailwind)
import TopHeader from "../components/header/Top-header";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";

// titel/beskrivelse i browserfanen og til søgemaskiner
export const metadata = {
  title: "Din Mægler",
  description: "Din Mægler en platform for ejendomshandel",
};

export default function RootLayout({ children }) {
  return (
    <html lang="da">
      <body className="antialiased">
        {/* mørk bjælke med kontaktinfo */}
        <TopHeader />
        {/* logo + menu */}
        <Header />
        {/* her indsættes den side man er på */}
        {children}
        <Footer />
      </body>
    </html>
  );
}