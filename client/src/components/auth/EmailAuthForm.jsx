import { useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import api from "../../services/api.js";
import {
  getErrorMessage,
  inputClass,
  primaryButtonClass,
} from "../../utilis/authUtilis.js";

const EmailAuthForm = ({ mode, onSuccess }) => {
  const isRegistering = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setErrorMessage("");
    try {
      const endpoint = isRegistering ? "/auth/register" : "/auth/login";
      const payload = isRegistering
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };
      const { data } = await api.post(endpoint, payload);
      onSuccess(data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      {isRegistering && (
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-800">
            Full name
          </span>
          <input
            autoComplete="name"
            className={inputClass}
            maxLength={80}
            minLength={2}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            required
            value={name}
          />
        </label>
      )}

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-800">
          Email address
        </span>
        <input
          autoComplete="email"
          className={inputClass}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-slate-800">
          Password
        </span>
        <span className="relative block">
          <input
            autoComplete={isRegistering ? "new-password" : "current-password"}
            className={`${inputClass} pr-12`}
            minLength={isRegistering ? 4 : undefined}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={
              isRegistering ? "At least 4 characters" : "Your password"
            }
            required
            type={showPassword ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-400 hover:text-slate-600"
            onClick={() => setShowPassword((visible) => !visible)}
            type="button"
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </span>
      </label>

      {errorMessage && (
        <p
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      <button className={primaryButtonClass} disabled={busy} type="submit">
        {busy && <LoaderCircle className="animate-spin" size={17} />}
        {busy
          ? isRegistering
            ? "Creating account..."
            : "Signing in..."
          : isRegistering
            ? "Create account"
            : "Sign in"}
      </button>
    </form>
  );
};

export default EmailAuthForm;
