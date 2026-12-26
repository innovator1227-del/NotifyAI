import { Bell } from "lucide-react";
import AuthIllustration from "./AuthIllustration";

const heroBackground = [
  "radial-gradient(65% 50% at 12% 5%, rgba(56,189,248,0.30), transparent 75%)",
  "radial-gradient(55% 50% at 90% 85%, rgba(37,99,235,0.28), transparent 75%)",
  "radial-gradient(45% 35% at 15% 95%, rgba(34,211,238,0.20), transparent 75%)",
  "linear-gradient(135deg, #102b46 0%, #123b5c 50%, #102b46 100%)",
].join(", ");

const AuthHero = () => (
  <aside className="hidden items-stretch justify-center px-1 py-2 md:flex">
    <div
      className="relative isolate h-full w-full max-w-[560px] overflow-hidden rounded-3xl bg-[#102b46] px-2 py-6 shadow-xl lg:py-8 lg:pl-12 lg:pr-8"
      style={{ backgroundImage: heroBackground }}
    >
      {/* Soft blue ambient glow */}
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-sky-400/15 blur-[100px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-blue-500/20 blur-[110px]" />
      <div className="pointer-events-none absolute left-1/3 top-1/2 h-64 w-64 rounded-full bg-cyan-400/10 blur-[100px]" />

      <div className="relative z-10 flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-950 text-white">
          <Bell size={20} />
        </span>
        <span className="font-display text-2xl font-extrabold tracking-tight text-white">
          Notify
          <span className="bg-gradient-to-r from-sky-300 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
            AI
          </span>
        </span>
      </div>

      <h1 className="relative z-10 mt-8 font-display text-3xl font-extrabold leading-tight tracking-tight text-white lg:text-4xl">
        Master your social noise.
      </h1>

      <p className="relative z-10 mt-3 max-w-md text-base leading-7 text-sky-100/75 lg:text-lg">
        AI-powered social media notification management in one unified
        workspace.
      </p>

      <div className="relative z-10 mt-6">
        <AuthIllustration />
      </div>
    </div>
  </aside>
);

export default AuthHero;
