import "./globals.css";
import TopHeader from "../components/header/Top-header";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";


export const metadata = {
  title: {


  },
  description: "Din Mægler en platform for ejendomshandel",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialised">
        <TopHeader />
        <Header />
        {children}
        <Footer />

      </body>
    </html>
  );
}