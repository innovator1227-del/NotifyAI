import { useRef } from "react";

const LENGTH = 6;

const OtpInput = ({ value, onChange, disabled = false, autoFocus = false }) => {
  const inputs = useRef([]);

  const focusAt = (index) =>
    inputs.current[Math.min(Math.max(index, 0), LENGTH - 1)]?.focus();

  const handleChange = (index, event) => {
    const raw = event.target.value.replace(/\D/g, "");

    // Keyboard SMS autofill delivers the whole code at once
    if (raw.length > 2) {
      const full = raw.slice(0, LENGTH);
      onChange(full);
      focusAt(full.length);
      return;
    }
    // Digit deleted
    if (!raw) {
      onChange(value.slice(0, index) + value.slice(index + 1));
      return;
    }
    const digit = raw.slice(-1);
    const next = (value.slice(0, index) + digit + value.slice(index + 1)).slice(
      0,
      LENGTH,
    );
    onChange(next);
    focusAt(Math.min(index + 1, next.length));
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !value[index] && index > 0) {
      event.preventDefault();
      onChange(value.slice(0, index - 1) + value.slice(index));
      focusAt(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    }
  };

  const handlePaste = (event) => {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, LENGTH);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    focusAt(pasted.length);
  };

  return (
    <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
      {Array.from({ length: LENGTH }, (_, index) => (
        <input
          aria-label={`Digit ${index + 1} of ${LENGTH}`}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && index === 0}
          className="h-14 w-full min-w-0 rounded-lg border border-slate-300 text-center text-xl font-bold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60"
          disabled={disabled}
          inputMode="numeric"
          key={index}
          onChange={(event) => handleChange(index, event)}
          onFocus={(event) => event.target.select()}
          onKeyDown={(event) => handleKeyDown(index, event)}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          value={value[index] || ""}
        />
      ))}
    </div>
  );
};

export default OtpInput;
