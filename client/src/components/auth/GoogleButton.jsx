import { useEffect, useRef } from "react";
import api from "../../services/api.js";
import { getErrorMessage } from "./authUtilis.js";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const GoogleButton = ({ onSuccess, onError }) => {
  const buttonRef = useRef(null);
  const handlers = useRef({ onSuccess, onError });
  handlers.current = { onSuccess, onError };

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let cancelled = false;
    let tries = 0;

    const init = () => {
      if (cancelled) return;
      // The Google script loads async, so wait for it
      if (!window.google?.accounts?.id) {
        if (++tries > 50) {
          handlers.current.onError?.(
            "Google sign-in could not load. Try again.",
          );
          return;
        }
        setTimeout(init, 100);
        return;
      }
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async ({ credential }) => {
          try {
            const { data } = await api.post("/auth/google", { credential });
            handlers.current.onSuccess(data);
          } catch (error) {
            handlers.current.onError?.(
              getErrorMessage(error, "Google sign-in failed. Try again."),
            );
          }
        },
      });
      const width = Math.min(
        400,
        Math.max(200, Math.floor(buttonRef.current?.offsetWidth || 320)),
      );
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "center",
        width,
      });
    };

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!CLIENT_ID) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
        Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID.
      </p>
    );
  }

  return <div className="flex min-h-[44px] justify-center" ref={buttonRef} />;
};

export default GoogleButton;
