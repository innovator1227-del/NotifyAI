import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroStats from "./HeroStats.jsx";
import image1 from "../../assets/hero/Image1.jpeg";
import image2 from "../../assets/hero/Image2.jpeg";
import image3 from "../../assets/hero/Image3.jpeg";

const slides = [
  {
    id: "noise",
    label: "Cut through the noise",
    image: image1,
  },
  {
    id: "urgent",
    label: "Catch what's urgent",
    image: image2,
  },
  {
    id: "unified",
    label: "One unified workspace",
    image: image3,
  },
];

const Hero = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (
      paused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    const timer = setInterval(
      () => setActive((index) => (index + 1) % slides.length),
      6000,
    );
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section id="home" className="relative isolate overflow-hidden text-white">
      {/* Full-section background image carousel */}
      {slides.map((slide, index) => (
        <img
          key={slide.id}
          src={slide.image}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 -z-20 h-full w-full object-cover object-[center_42%] transition-opacity duration-1000 sm:object-center ${
            index === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* Dark overlay for text readability */}
      <div className="absolute inset-0 -z-10" />

      {/* Hero text */}
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-24 text-center sm:pt-32">
        <span className="inline-flex rounded-full border border-indigo-300/30 bg-sky-500/20 px-4 py-2 text-sm text-sky-950 backdrop-blur-sm">
          AI-powered notification management
        </span>

        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold tracking-tight sm:text-6xl text-sky-950">
          Master your
          <span className="bg-gradient-to-r from-sky-600 to-violet-800 bg-clip-text text-transparent">
            social noise.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-900">
          AI-powered social media notification management in one unified
          workspace.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/auth?mode=register"
            className="rounded-lg bg-sky-800 px-6 py-3 font-semibold shadow-lg transition hover:bg-sky-900"
          >
            Get started free <ArrowRight className="ml-2 inline" size={17} />
          </Link>

          <a
            href="#how-it-works"
            className="rounded-lg border border-white/30 bg-white/10 px-6 py-3 font-semibold backdrop-blur-sm transition hover:bg-white/20 text-sky-950"
          >
            Learn more
          </a>
        </div>

        {/* Slide indicators */}
        <div className="mt-10 flex justify-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show ${slide.label}`}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
              className={`h-2 rounded-full transition-all ${
                active === index ? "w-8 bg-sky-800" : "w-2 bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Statistics displayed over the background image */}
      <div className="mx-auto max-w-7xl px-6 pb-16">
        <HeroStats />
      </div>
    </section>
  );
};

export default Hero;
