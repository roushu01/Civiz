import { useMemo, useState } from "react";


const STEPS = ["Received", "Under review", "Work in progress", "Resolved"];

const APPLICATIONS = [
  {
    id: "CMP-1001",
    issue: "Damaged road",
    location: "Kankarbagh, Patna",
    filedOn: "10 Nov 2026",
    department: "Roads & Public Works",
    step: 4,
    dates: ["10 Nov 2026", "10 Nov 2026", "11 Nov 2026", "13 Nov 2026"],
    note: "Potholes filled and the road has been levelled.",
  },
  {
    id: "CMP-1002",
    issue: "Dirty river",
    location: "Digha Ghat, Patna",
    filedOn: "15 Nov 2026",
    department: "Sanitation & Environment",
    step: 3,
    dates: ["15 Nov 2026", "15 Nov 2026", "17 Nov 2026"],
    note: "Cleanup team is clearing waste from the riverbank.",
  },
  {
    id: "CMP-1003",
    issue: "Unmanaged market",
    location: "Boring Road, Patna",
    filedOn: "17 Nov 2026",
    department: "Market Management",
    step: 2,
    dates: ["17 Nov 2026", "18 Nov 2026"],
    note: "An officer is visiting the market to mark vending zones.",
  },
  {
    id: "CMP-1004",
    issue: "Damaged road",
    location: "Rajendra Nagar, Patna",
    filedOn: "19 Nov 2026",
    department: "Roads & Public Works",
    step: 1,
    dates: ["19 Nov 2026"],
    note: "Your complaint has been received and will be assigned shortly.",
  },
  {
    id: "CMP-1005",
    issue: "Dirty river",
    location: "Gai Ghat, Patna",
    filedOn: "6 Nov 2026",
    department: "Sanitation & Environment",
    step: 4,
    dates: ["6 Nov 2026", "6 Nov 2026", "8 Nov 2026", "11 Nov 2026"],
    note: "Drain outlet blocked and the river stretch has been cleaned.",
  },
  {
    id: "CMP-1006",
    issue: "Unmanaged market",
    location: "Patna City Market",
    filedOn: "14 Nov 2026",
    department: "Market Management",
    step: 3,
    dates: ["14 Nov 2026", "15 Nov 2026", "17 Nov 2026"],
    note: "Waste collection time is being set up for the vegetable market.",
  },
  {
    id: "CMP-1007",
    issue: "Damaged road",
    location: "Boring Canal Road, Patna",
    filedOn: "18 Nov 2026",
    department: "Roads & Public Works",
    step: 2,
    dates: ["18 Nov 2026", "19 Nov 2026"],
    note: "A site inspection has been scheduled for tomorrow.",
  },
  {
    id: "CMP-1008",
    issue: "Dirty river",
    location: "Kurji Ghat, Patna",
    filedOn: "19 Nov 2026",
    department: "Sanitation & Environment",
    step: 1,
    dates: ["19 Nov 2026"],
    note: "Your complaint has been received and will be assigned shortly.",
  },
];

const STATUS = {
  1: { label: "Received", badge: "bg-slate-200 text-slate-800" },
  2: { label: "Under review", badge: "bg-amber-100 text-amber-800" },
  3: { label: "In progress", badge: "bg-sky-100 text-sky-800" },
  4: { label: "Resolved", badge: "bg-emerald-100 text-emerald-800" },
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: 1, label: "Received" },
  { key: 2, label: "Under review" },
  { key: 3, label: "In progress" },
  { key: 4, label: "Resolved" },
];

/* ---------------- Pieces ---------------- */

function Timeline({ app }) {
  return (
    <ol className="mt-6">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const done = number < app.step || app.step === 4;
        const current = number === app.step && app.step !== 4;
        const last = index === STEPS.length - 1;

        return (
          <li key={label} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && (
              <span
                aria-hidden="true"
                className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${
                  done ? "bg-emerald-500" : "bg-slate-200"
                }`}
              />
            )}

            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                done
                  ? "bg-emerald-500 text-white"
                  : current
                  ? "bg-slate-900 text-white ring-4 ring-slate-200"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {done ? "✓" : number}
            </span>

            <div className="pt-1">
              <p
                className={`font-medium ${
                  done || current ? "text-slate-900" : "text-slate-400"
                }`}
              >
                {label}
                {current && (
                  <span className="ml-2 rounded-full bg-slate-900 px-2 py-0.5 text-xs font-medium text-white">
                    Now
                  </span>
                )}
              </p>
              <p className="text-sm text-slate-500">
                {app.dates[index] || "Waiting"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="font-medium text-slate-900">{value}</p>
    </div>
  );
}

// One complaint: a tappable summary row that opens to show the full status.
function ComplaintCard({ app, open, onToggle }) {
  const status = STATUS[app.step];

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left sm:p-5"
      >
        <div className="min-w-0">
          <p className="text-sm text-slate-500">{app.id}</p>
          <p className="truncate font-semibold text-slate-900">{app.issue}</p>
          <p className="truncate text-sm text-slate-500">{app.location}</p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${status.badge}`}
          >
            {status.label}
          </span>
          <span
            aria-hidden="true"
            className={`text-slate-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          >
            ▾
          </span>
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-100 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Detail label="Filed on" value={app.filedOn} />
            <Detail label="Handled by" value={app.department} />
          </div>

          <p className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
            {app.note}
          </p>

          <Timeline app={app} />
        </div>
      )}
    </article>
  );
}

/* ---------------- Page ---------------- */

export function TrackApplication({ onBack }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(APPLICATIONS[0].id);

  // How many complaints are in each status (for the filter buttons).
  const counts = useMemo(() => {
    const c = { all: APPLICATIONS.length, 1: 0, 2: 0, 3: 0, 4: 0 };
    APPLICATIONS.forEach((a) => (c[a.step] += 1));
    return c;
  }, []);

  // Apply the status filter and the search text together.
  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return APPLICATIONS.filter((a) => {
      const matchesFilter = filter === "all" || a.step === filter;
      const matchesText =
        !text ||
        `${a.id} ${a.issue} ${a.location}`.toLowerCase().includes(text);
      return matchesFilter && matchesText;
    });
  }, [query, filter]);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 md:py-16">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-6 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          &larr; Back to home
        </button>
      )}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl md:text-4xl">
          Track your complaints
        </h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          See all your complaints in one place. Tap any complaint to view its
          full progress.
        </p>
      </div>

      {/* Search */}
      <label htmlFor="search" className="sr-only">
        Search complaints
      </label>
      <input
        id="search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by ID, issue or location"
        className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900"
      />

      {/* Status filters */}
      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={active}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "border-slate-900 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {f.label} ({counts[f.key]})
            </button>
          );
        })}
      </div>

      {/* Complaint list */}
      <div className="mt-6 space-y-4">
        {visible.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-slate-600">
            No complaints match your search.
          </p>
        ) : (
          visible.map((app) => (
            <ComplaintCard
              key={app.id}
              app={app}
              open={openId === app.id}
              onToggle={() => setOpenId(openId === app.id ? null : app.id)}
            />
          ))
        )}
      </div>
    </main>
  );
}

export default TrackApplication;