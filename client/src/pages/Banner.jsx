import React from "react";
import overviewBg from "../assets/hero/Image4.jpeg";

const Banner = ({ user, onIntegration, onInbox, onProfile, onAi, onOrder }) => {
  return (
    <div className="mb-6">
      <section className="relative overflow-hidden rounded-2xl shadow-lg">
        <img
          src={overviewBg}
          alt="NotifyAI dashboard background"
          className="block h-auto w-full"
        />

        {/* Image overlay */}
        <div className="absolute inset-0 bg-white/10" />

        {/* Welcome content */}
        <div className="absolute inset-0 flex flex-col justify-between px-4 py-4 sm:px-10 sm:py-8">
          {/* Text on the left, vertically centered */}
          <div className="flex flex-1 items-center">
            <div className="flex max-w-xl flex-col gap-3 text-left sm:gap-4">
              <h1 className="text-2xl font-extrabold text-sky-950 sm:text-4xl">
                Welcome back, {user?.name?.split(" ")[0] || "there"}.
              </h1>

              <p className="text-sm leading-6 text-sky-950  bg-indigo-500/20 px-4 py-2 bg-blur-sm rounded-xl">
                Your AI-powered notification assistant is ready. Stay focused
                and take control of your social channels.
              </p>
            </div>
          </div>

          {/* Buttons stay at the bottom */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onIntegration}
              className="rounded-lg border border-sky-800 bg-white/80 px-5 py-2.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
            >
              Explore Platform
            </button>

            <button
              type="button"
              onClick={onInbox}
              className="rounded-lg border border-sky-800 bg-white/80 px-5 py-2.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
            >
              View Notifications
            </button>

            <button
              type="button"
              onClick={onProfile}
              className="rounded-lg border border-sky-800 bg-white/80 px-5 py-2.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
            >
              View Profile
            </button>

            <button
              type="button"
              onClick={onAi}
              className="rounded-lg border border-sky-800 bg-white/80 px-5 py-2.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
            >
              AI Summary
            </button>

            <button
              type="button"
              onClick={onOrder}
              className="rounded-lg border border-sky-800 bg-white/80 px-5 py-2.5 text-xs font-bold text-sky-900 hover:bg-sky-100"
            >
              Urgeny Order
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Banner;
