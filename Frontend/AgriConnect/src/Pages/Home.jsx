import Navbar from "../Components/Common/Navbar";
import Hero from "../Components/Home/Hero";
import PopularServices from "../Components/Home/popularServices";
import ContactSection from "../Components/Home/ContactSection";
import AboutSection from "../Components/Home/AboutSection";

const Home = () => {
  return (
    <>
      <Navbar />

      <main>
        <Hero />

        <PopularServices />

        <AboutSection />

        <ContactSection />
      </main>
    </>
  );
};

export default Home;