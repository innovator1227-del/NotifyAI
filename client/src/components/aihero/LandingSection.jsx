import { useState } from "react";
import { ChevronDown, Focus, Layers, LoaderCircle, Zap } from "lucide-react";
import {
  getErrorMessage,
  inputClass,
  primaryButtonClass,
} from "../../utilis/authUtilis.js";
import api from "../../services/api.js";

const Section = ({
  id,
  eyebrow,
  title,
  subtitle,
  tone = "white",
  children,
}) => (
  <section
    className={`${tone === "white" ? "bg-white" : "bg-slate-50"} scroll-mt-4 px-6 py-20 lg:px-10`}
    id={id}
  >
    <div className="mx-auto max-w-6xl">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-700">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-sky-950 sm:text-4xl">
          {title}
        </h2>
        {subtitle && <p className="mt-4 text-slate-500">{subtitle}</p>}
      </div>
      <div className="mt-12">{children}</div>
    </div>
  </section>
);

const features = [
  {
    icon: Layers,
    title: "One unified inbox",
    text: "Bring Telegram, Facebook, Instagram and WhatsApp notifications into a single workspace.",
  },
  {
    icon: Focus,
    title: "AI urgency ranking",
    text: "Every notification gets a priority score, so the urgent ones rise to the top.",
  },
  {
    icon: Zap,
    title: "Your rules, your focus",
    text: "Set important contacts and categories, add quiet hours, and get a digest instead of constant pings.",
  },
];

const steps = [
  {
    title: "Create your account",
    text: "Sign up with email, Google or your phone number.",
  },
  {
    title: "Connect your platforms",
    text: "Link your accounts in a few clicks. Nothing to install.",
  },
  {
    title: "Focus on what matters",
    text: "NotifyAI ranks everything, and you act on what is urgent.",
  },
];

const faqs = [
  {
    q: "What is NotifyAI?",
    a: "NotifyAI collects your social media notifications in one place and ranks each one by urgency, so you can focus on what matters.",
  },
  {
    q: "Which platforms are supported?",
    a: "Telegram, Facebook, Instagram and WhatsApp today, with more platforms planned.",
  },
  {
    q: "How does the urgency ranking work?",
    a: "Each notification is scored using your preferences, such as important categories and contacts, and the priority threshold you choose.",
  },
  {
    q: "How can I sign up?",
    a: "Use your email, your Google account, or an Ethiopian mobile number with a one-time code.",
  },
];

export const Features = () => (
  <Section
    eyebrow="Features"
    id="features"
    subtitle="Everything you need to stay on top of your notifications without living in every app."
    title="Built to give you your attention back"
  >
    <div className="grid gap-6 md:grid-cols-3">
      {features.map(({ icon: Icon, title, text }) => (
        <div
          className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          key={title}
        >
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <Icon size={22} />
          </span>
          <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
        </div>
      ))}
    </div>
  </Section>
);

export const HowItWorks = () => (
  <Section
    eyebrow="How it works"
    id="how-it-works"
    title="Up and running in three steps"
    tone="slate"
  >
    <ol className="grid gap-6 md:grid-cols-3">
      {steps.map(({ title, text }, index) => (
        <li
          className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-200 hover:shadow-lg transition hover:-translate-y-1"
          key={title}
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-sm font-bold text-white">
            {index + 1}
          </span>
          <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">{text}</p>
        </li>
      ))}
    </ol>
  </Section>
);

export const Faq = () => (
  <Section eyebrow="FAQ" id="faq" title="Frequently asked questions">
    <div className="mx-auto max-w-3xl space-y-3">
      {faqs.map(({ q, a }) => (
        <details
          className="group rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
          key={q}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown
              className="shrink-0 text-slate-400 transition group-open:rotate-180"
              size={18}
            />
          </summary>
          <p className="mt-3 text-sm leading-6 text-slate-500">{a}</p>
        </details>
      ))}
    </div>
  </Section>
);

export const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus({ type: "", text: "" });
    try {
      const { data } = await api.post("/public/contact", form);
      setStatus({ type: "success", text: data.message });
      setForm({ name: "", email: "", message: "", website: "" });
    } catch (error) {
      setStatus({ type: "error", text: getErrorMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section
      eyebrow="Contact"
      id="contact"
      subtitle="Questions or feedback? Send us a message and we'll reply by email."
      title="Get support"
      tone="slate"
    >
      <form className="mx-auto max-w-xl space-y-4" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-800">
              Name
            </span>
            <input
              className={inputClass}
              maxLength={80}
              minLength={2}
              onChange={update("name")}
              required
              value={form.name}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-800">
              Email
            </span>
            <input
              className={inputClass}
              onChange={update("email")}
              required
              type="email"
              value={form.email}
            />
          </label>
        </div>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-800">
            Message
          </span>
          <textarea
            className={`${inputClass} min-h-32 resize-y`}
            maxLength={2000}
            minLength={10}
            onChange={update("message")}
            required
            value={form.message}
          />
        </label>

        {/* Honeypot: hidden from people, filled in by bots */}
        <input
          aria-hidden="true"
          autoComplete="off"
          className="hidden"
          name="website"
          onChange={update("website")}
          tabIndex={-1}
          value={form.website}
        />

        {status.text && (
          <p
            className={`rounded-lg border px-3.5 py-3 text-sm ${
              status.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-200 bg-rose-50 text-rose-700"
            }`}
            role="alert"
          >
            {status.text}
          </p>
        )}

        <button className={primaryButtonClass} disabled={busy} type="submit">
          {busy && <LoaderCircle className="animate-spin" size={17} />}
          {busy ? "Sending..." : "Send message"}
        </button>
      </form>
    </Section>
  );
};
