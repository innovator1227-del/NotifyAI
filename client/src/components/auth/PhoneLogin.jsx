import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import api from "../../services/api.js";
import OtpInput from "./OtpInput.jsx";
import EthiopianFlag from "../../utilis/EthiopianFlag.jsx";
import {
  getErrorMessage,
  inputClass,
  primaryButtonClass,
} from "../../utilis/authUtilis.js";

const RESEND_SECONDS = 60;

// 911234567, 0911234567, 251911234567 and +251911234567 all become 911234567
const toLocalDigits = (value) =>
  value
    .replace(/\D/g, "")
    .replace(/^(251|0)/, "")
    .slice(0, 9);

const isValidLocal = (digits) => /^[79]\d{8}$/.test(digits);
const prettyPhone = (digits) =>
  `+251 ${digits.replace(/(\d{3})(?=\d)/g, "$1 ")}`;

const PhoneLogin = ({ onSuccess, onStepChange }) => {
  const [step, setStep] = useState("phone"); // "phone" | "code"
  const [local, setLocal] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const fullPhone = `+251${local}`;

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function goToStep(next) {
    setStep(next);
    onStepChange?.(next);
  }

  async function sendCode(event) {
    event?.preventDefault();
    if (!isValidLocal(local)) {
      setErrorMessage(
        "Enter a valid Ethiopian mobile number, e.g. 0911234567 or 0711234567.",
      );
      return;
    }
    setBusy(true);
    setErrorMessage("");
    try {
      await api.post("/auth/phone/request", { phone: fullPhone });
      setCode("");
      setCooldown(RESEND_SECONDS);
      goToStep("code");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setBusy(true);
    setErrorMessage("");
    try {
      const { data } = await api.post("/auth/phone/verify", {
        phone: fullPhone,
        code,
      });
      onSuccess(data);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function changeNumber() {
    setCode("");
    setErrorMessage("");
    goToStep("phone");
  }

  const errorBox = errorMessage && (
    <p
      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
      role="alert"
    >
      {errorMessage}
    </p>
  );

  if (step === "phone") {
    return (
      <form className="space-y-4" onSubmit={sendCode}>
        <div>
          <label
            className="mb-2 block text-sm font-semibold text-slate-800"
            htmlFor="phone"
          >
            Phone Number
          </label>
          <div className="flex gap-2">
            <span className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 shadow-sm">
              <EthiopianFlag className="h-4 w-6" />
              +251
            </span>
            <input
              autoComplete="tel-national"
              className={inputClass}
              id="phone"
              inputMode="numeric"
              onChange={(event) => setLocal(toLocalDigits(event.target.value))}
              placeholder="911 234 567"
              required
              type="tel"
              value={local}
            />
          </div>
        </div>

        {errorBox}

        <button
          className={primaryButtonClass}
          disabled={busy || !isValidLocal(local)}
          type="submit"
        >
          {busy && <LoaderCircle className="animate-spin" size={17} />}
          {busy ? "Sending code..." : "Send OTP / Verification Code"}
        </button>
      </form>
    );
  }

  return (
    <form className="space-y-5" onSubmit={verifyCode}>
      <button
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-slate-700"
        onClick={changeNumber}
        type="button"
      >
        <ArrowLeft size={16} />
        Change number
      </button>

      <p className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        Code sent to
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
          <EthiopianFlag className="h-3 w-[18px]" />
          {prettyPhone(local)}
        </span>
      </p>

      <OtpInput autoFocus disabled={busy} onChange={setCode} value={code} />

      {errorBox}

      <button
        className={primaryButtonClass}
        disabled={busy || code.length !== 6}
        type="submit"
      >
        {busy && <LoaderCircle className="animate-spin" size={17} />}
        {busy ? "Verifying..." : "Verify and sign in"}
      </button>

      <p className="text-center text-sm text-slate-500">
        Didn't get the code?{" "}
        <button
          className="font-semibold text-indigo-600 transition hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
          disabled={busy || cooldown > 0}
          onClick={sendCode}
          type="button"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </p>
    </form>
  );
};

export default PhoneLogin;
