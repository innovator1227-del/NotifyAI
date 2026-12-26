import { Bell } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";

const links = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

const HeroHeader = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-xl font-serif shadow-sm">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-3 py-5 lg:px-10">
        <div className="flex items-center gap-3">
          <Link
            aria-label="NotifyAI home"
            className="flex shrink-0 items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-slate-900"
            to="/"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-800 text-white">
              <Bell size={20} />
            </span>
            <span>
              Notify<span className="text-sky-900">AI</span>
            </span>
          </Link>
        </div>

        <ul className="hidden items-center gap-8 font-medium md:flex text-sky-800">
          {links.map((link) => (
            <li key={link.href}>
              <a className="transition hover:text-sky-900" href={link.href}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            className="rounded-lg px-4 py-2 text-sm font-bold transition text-sky-800 hover:text-sky-900 bg-sky-100 hover:translate-x-0.5"
            to="/auth"
          >
            Login in
          </Link>
          <Link
            className="rounded-lg bg-sky-100 px-4 py-2 text-sm font-bold text-sky-800 shadow-sm transition hover:translate-x-0.5"
            to="/auth?mode=register"
          >
            Get started
          </Link>
        </div>

        <button
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid h-10 w-10 place-items-center rounded-lg text-sky-950 md:hidden"
          onClick={() => setOpen((value) => !value)}
          type="button"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="mx-6 rounded-2xl border border-white/10 bg-sky-700 p-4 backdrop-blur md:hidden">
          <ul className="space-y-1 text-sm font-medium text-slate-200">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  className="block rounded-lg px-3 py-2.5 transition hover:bg-white/10"
                  href={link.href}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Link
              className="rounded-lg border border-white/20 px-4 py-2.5 text-center text-sm font-semibold text-white"
              to="/auth"
            >
              Sign in
            </Link>
            <Link
              className="rounded-lg bg-white px-4 py-2.5 text-center text-sm font-bold text-indigo-700"
              to="/auth?mode=register"
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default HeroHeader;
