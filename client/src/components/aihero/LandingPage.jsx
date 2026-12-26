import Hero from "./Hero";
import { Contact, Faq, Features, HowItWorks } from "./LandingSection";

const LandingPage = () => (
  <>
    <div className="font-serif">
      <Hero />
      <Features />
      <HowItWorks />
      <Faq />
      <Contact />
    </div>
  </>
);

export default LandingPage;
