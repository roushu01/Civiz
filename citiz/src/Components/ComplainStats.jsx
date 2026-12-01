import React, { useEffect, useRef, useState } from "react";

/*
  Change these numbers to your real data.
  Pending is calculated automatically (total - solved).
*/
const TOTAL = 560;
const SOLVED = 486;
const PENDING = TOTAL - SOLVED;

/*
  Counts 0, 1, 2, 3 ... up to `target` at a steady speed (no easing),
  so the number visibly ticks up one after another.
  Starts only when `start` becomes true.
*/
function useTickUp(target, start, duration = 3000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) {
      setValue(target);
      return;
    }

    let frame;
    const begin = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - begin) / duration, 1);
      setValue(Math.floor(target * progress)); // linear = steady ticking
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setValue(target); // make sure it lands exactly on the total
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, start, duration]);

  return value;
}

function StatCard({ label, target, start, color, note }) {
  const count = useTickUp(target, start);
  const percent = Math.round((target / TOTAL) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <p className="font-medium text-slate-600">{label}</p>

      <p className={`mt-3 text-6xl font-bold tabular-nums ${color}`}>
        {count.toLocaleString("en-IN")}
      </p>

      <p className="mt-4 text-sm text-slate-500">{note(percent)}</p>
    </div>
  );
}

export function ComplaintStats() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  // Start counting when the section scrolls into view (plays once).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
          Every complaint counted, every complaint followed up
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          A live look at how many complaints citizens have raised, how many we
          have solved, and how many are still being worked on.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard
          label="Total complaints"
          target={TOTAL}
          start={visible}
          color="text-slate-900"
          note={() => "Received from citizens so far"}
        />
        <StatCard
          label="Complaints solved"
          target={SOLVED}
          start={visible}
          color="text-emerald-600"
          note={(p) => `${p}% of all complaints are solved`}
        />
        <StatCard
          label="Complaints pending"
          target={PENDING}
          start={visible}
          color="text-amber-600"
          note={(p) => `${p}% are being worked on`}
        />
      </div>
    </section>
  );
}

export default ComplaintStats;