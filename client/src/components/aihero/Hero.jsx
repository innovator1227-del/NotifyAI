import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HeroStats from "./HeroStats.jsx";
import AuthIllustration from "../auth/AuthIllustration.jsx";

const slides = [
  {
    id: "noise",
    label: "Cut through the noise",
    background:
      "radial-gradient(60% 50% at 80% 10%, rgba(99,102,241,0.45), transparent 70%), radial-gradient(50% 50% at 10% 90%, rgba(168,85,247,0.30), transparent 70%), linear-gradient(135deg,#0a0d24,#14163f)",
  },
  {
    id: "urgent",
    label: "Catch what's urgent",
    background:
      "radial-gradient(55% 50% at 20% 15%, rgba(34,211,238,0.28), transparent 70%), radial-gradient(60% 50% at 90% 90%, rgba(99,102,241,0.40), transparent 70%), linear-gradient(135deg,#071a2e,#0f1d4a)",
  },
  {
    id: "unified",
    label: "One unified workspace",
    background:
      "radial-gradient(55% 50% at 85% 20%, rgba(217,70,239,0.32), transparent 70%), radial-gradient(55% 50% at 10% 85%, rgba(79,70,229,0.40), transparent 70%), linear-gradient(135deg,#150b2e,#2a1058)",
  },
];

const dotGrid = {
  backgroundImage:
    "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
  backgroundSize: "28px 28px",
};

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
    <section
      className="relative isolate overflow-hidden bg-[#0a0d24] text-white"
      id="home"
      onBlur={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Crossfading backgrounds */}
      {slides.map((slide, index) => (
        <div
          aria-hidden="true"
          className={`absolute inset-0 -z-10 transition-opacity duration-1000 ${
            index === active ? "opacity-100" : "opacity-0"
          }`}
          key={slide.id}
          style={{ background: slide.background }}
        />
      ))}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={dotGrid}
      />

      <div className="flex min-h-screen flex-col">
        <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-6 py-12 lg:grid-cols-2 lg:px-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-100 backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              {slides[active].label}
            </span>

            <h1 className="mt-6 text-3xl font-bold leading-[1.1] tracking-tight sm:text-2xl lg:text-6xl">
              Master your{" "}
              <span className="bg-gradient-to-r from-sky-400 to-violet-400 bg-clip-text text-transparent">
                social noise.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              AI-powered social media notification management in one unified
              workspace.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Connect Telegram, Facebook, Instagram and WhatsApp in minutes.
              NotifyAI ranks every notification by urgency, so you only act on
              what matters.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-400 hover:to-purple-400 focus:outline-none focus:ring-4 focus:ring-indigo-400/30"
                to="/auth?mode=register"
              >
                Get started free
                <ArrowRight size={17} />
              </Link>
              {[
                { label: "Sign in", to: "/auth" },
                { label: "How it works", href: "#how-it-works" },
                { label: "Get support", href: "#contact" },
              ].map((item) =>
                item.to ? (
                  <Link
                    className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                    key={item.label}
                    to={item.to}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                    href={item.href}
                    key={item.label}
                  >
                    {item.label}
                  </a>
                ),
              )}
            </div>

            <div className="mt-10 flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  aria-label={`Show slide ${index + 1}: ${slide.label}`}
                  className={`h-2 rounded-full transition-all ${
                    index === active
                      ? "w-8 bg-white"
                      : "w-2 bg-white/40 hover:bg-white/60"
                  }`}
                  key={slide.id}
                  onClick={() => setActive(index)}
                  type="button"
                />
              ))}
            </div>
          </div>

          <div className="hidden md:block">
            <AuthIllustration />
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-10">
          <HeroStats />
        </div>
      </div>
    </section>
  );
};

export default Hero;
