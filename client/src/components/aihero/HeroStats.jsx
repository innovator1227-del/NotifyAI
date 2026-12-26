import { useEffect, useRef, useState } from "react";
import { BellRing, Layers, Link2, Users } from "lucide-react";
import usePublicStats from "./usePublicState";

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const useCountUp = (target, active, duration = 1400) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active || target == null) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active, duration]);

  return value;
};

const StatItem = ({ icon: Icon, label, value, active }) => {
  const count = useCountUp(value, active);
  return (
    <div className="flex items-center gap-4 bg-white/[0.04] p-5">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-indigo-200">
        <Icon size={20} />
      </span>
      <div>
        <p className="font-display text-2xl font-extrabold leading-none text-white">
          {value == null ? "—" : compact.format(count)}
        </p>
        <p className="mt-1.5 text-xs font-medium text-slate-400">{label}</p>
      </div>
    </div>
  );
};

const HeroStats = () => {
  const stats = usePublicStats();
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const items = [
    { icon: Users, label: "Active users", value: stats?.users },
    {
      icon: Link2,
      label: "Connected accounts",
      value: stats?.connectedAccounts,
    },
    {
      icon: BellRing,
      label: "Notifications ranked",
      value: stats?.notifications,
    },
    {
      icon: Layers,
      label: "Platforms supported",
      value: stats?.platforms ?? 4,
    },
  ];

  return (
    <div
      className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur sm:grid-cols-2 lg:grid-cols-4"
      ref={ref}
    >
      {items.map((item) => (
        <StatItem active={visible} key={item.label} {...item} />
      ))}
    </div>
  );
};

export default HeroStats;
