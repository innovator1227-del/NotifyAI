export const TOKEN_KEY = "notifyai_token";

export const getErrorMessage = (
  error,
  fallback = "Unable to connect to the server. Check your connection and try again.",
) => error?.response?.data?.message || fallback;

export const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

export const primaryButtonClass =
  "flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/25 transition hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-60";

export const linkClass =
  "font-semibold text-indigo-600 transition hover:text-indigo-700";
