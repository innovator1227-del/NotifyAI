import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import EmailAuthForm from "../components/auth/EmailAuthForm.jsx";
import GoogleButton from "../components/auth/GoogleButton.jsx";
import LogoMark from "../components/auth/LogoMark.jsx";
import PhoneLogin from "../components/auth/PhoneLogin.jsx";

import AuthHero from "../components/auth/AuthHero.jsx";
import { TOKEN_KEY, linkClass } from "../components/auth/authUtilis.js";

const Divider = ({ children }) => (
  <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
    <span className="h-px flex-1 bg-slate-200" />
    {children}
    <span className="h-px flex-1 bg-slate-200" />
  </div>
);

const dividerText = {
  phone: "or sign in with phone number",
  email: "or sign in with email",
  register: "or sign up with email",
};

const alternatives = {
  phone: { label: "Sign in with Email instead", target: "email" },
  email: { label: "Sign in with Phone number instead", target: "phone" },
  register: { label: "Sign up with phone number instead", target: "phone" },
};

const AuthPage = ({ onAuthenticated }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState(
    searchParams.get("mode") === "register" ? "register" : "phone",
  ); // "phone" | "email" | "register"
  const [otpActive, setOtpActive] = useState(false);
  const [googleError, setGoogleError] = useState("");

  function completeAuth(data) {
    localStorage.setItem(TOKEN_KEY, data.token);
    onAuthenticated(data.user);
  }

  function goTo(next) {
    setView(next);
    setOtpActive(false);
    setGoogleError("");
    setSearchParams(next === "register" ? { mode: "register" } : {}, {
      replace: true,
    });
  }

  const [title, subtitle] = otpActive
    ? ["Check your phone", "We sent a 6-digit verification code by SMS"]
    : view === "register"
      ? ["Create your account", "Start mastering your social noise"]
      : ["Welcome back", "Login to your workspace"];

  const alternative = alternatives[view];

  return (
    <main className="grid flex-1 min-h-[520px] content-center md:grid-cols-2 md:[&>aside]:w-fit md:[&>aside]:justify-self-end md:[&>section]:justify-start">
      <AuthHero />
      <section className="flex items-center justify-center bg-slate-50 px-2 py-2 md:items-stretch">
        <div className="w-full max-w-[496px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:h-full">
          <div className="flex flex-col items-center text-center">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-slate-900 to-[#1b1f4a] shadow-md shadow-slate-900/20 ring-1 ring-white/10">
              <LogoMark className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-slate-900">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>

          <div className="mt-4">
            {/* Stays mounted so Google's button isn't re-initialized */}
            <div className={otpActive ? "hidden" : ""}>
              <GoogleButton onError={setGoogleError} onSuccess={completeAuth} />
              {googleError && (
                <p
                  className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
                  role="alert"
                >
                  {googleError}
                </p>
              )}
              <Divider>{dividerText[view]}</Divider>
            </div>

            {view === "phone" ? (
              <PhoneLogin
                onStepChange={(step) => setOtpActive(step === "code")}
                onSuccess={completeAuth}
              />
            ) : (
              <EmailAuthForm
                key={view}
                mode={view === "register" ? "register" : "login"}
                onSuccess={completeAuth}
              />
            )}

            {!otpActive && (
              <>
                <Divider>or</Divider>
                <div className="text-center text-sm">
                  <button
                    className={linkClass}
                    onClick={() => goTo(alternative.target)}
                    type="button"
                  >
                    {alternative.label}
                  </button>
                </div>
                <p className="mt-4 text-center text-sm text-slate-500">
                  {view === "register" ? (
                    <>
                      Already have an account?{" "}
                      <button
                        className={linkClass}
                        onClick={() => goTo("phone")}
                        type="button"
                      >
                        Sign in
                      </button>
                    </>
                  ) : (
                    <>
                      New to NotifyAI?{" "}
                      <button
                        className={linkClass}
                        onClick={() => goTo("register")}
                        type="button"
                      >
                        Create an account
                      </button>
                    </>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default AuthPage;
