import { useEffect, useRef, useState } from "react";

/* ---------------- Dummy data (replace with your API later) ---------------- */

const DEFAULT_VOLUNTEER = { name: "Anil Singh", area: "Kankarbagh, Patna" };

const ISSUE_STYLE = {
  "Damaged road": { tone: "bg-amber-100 text-amber-800", fallback: "bg-amber-200" },
  "Dirty river": { tone: "bg-sky-100 text-sky-800", fallback: "bg-sky-200" },
  "Unmanaged market": { tone: "bg-emerald-100 text-emerald-800", fallback: "bg-emerald-200" },
};

// status: "open" = nobody has taken it, "taken" = this volunteer is working on it, "solved" = done
const INITIAL_COMPLAINTS = [
  {
    id: 1,
    issue: "Damaged road",
    location: "Kankarbagh Main Road",
    distance: "0.8 km away",
    reported: "2 hours ago",
    img: "/images/damaged-road-1.jpg",
    description: "Deep potholes near the bus stop. Two-wheelers are slipping.",
    status: "open",
  },
  {
    id: 2,
    issue: "Dirty river",
    location: "Gai Ghat",
    distance: "2.4 km away",
    reported: "5 hours ago",
    img: "/images/dirty-river-1.jpg",
    description: "Plastic and household waste are piling up on the bank.",
    status: "open",
  },
  {
    id: 3,
    issue: "Unmanaged market",
    location: "Kankarbagh Market",
    distance: "1.1 km away",
    reported: "Yesterday",
    img: "/images/market-1.jpg",
    description: "Carts block the whole lane, so people cannot walk through.",
    status: "open",
  },
  {
    id: 4,
    issue: "Damaged road",
    location: "Lohiya Path",
    distance: "1.6 km away",
    reported: "Yesterday",
    img: "/images/damaged-road-2.jpg",
    description: "Half of the road washed away after the rain.",
    status: "taken",
    eta: "2 days",
  },
  {
    id: 5,
    issue: "Dirty river",
    location: "Digha Ghat",
    distance: "3.0 km away",
    reported: "2 days ago",
    img: "/images/dirty-river-2.jpg",
    description: "Drain water is flowing straight into the river.",
    status: "taken",
    eta: "6 hours",
  },
  {
    id: 6,
    issue: "Unmanaged market",
    location: "Rajendra Nagar Market",
    distance: "2.0 km away",
    reported: "4 days ago",
    img: "/images/market-2.jpg",
    description: "Vegetable waste left on the road every evening.",
    status: "solved",
    solvedOn: "15 Nov 2026",
  },
  {
    id: 7,
    issue: "Damaged road",
    location: "Boring Road crossing",
    distance: "2.8 km away",
    reported: "6 days ago",
    img: "/images/damaged-road-3.jpg",
    description: "Broken surface and an open manhole cover.",
    status: "solved",
    solvedOn: "12 Nov 2026",
  },
  {
    id: 8,
    issue: "Dirty river",
    location: "Kurji Ghat",
    distance: "3.4 km away",
    reported: "1 week ago",
    img: "/images/dirty-river-3.jpg",
    description: "Floating garbage near the steps of the ghat.",
    status: "solved",
    solvedOn: "9 Nov 2026",
  },
];

// Complaints that "arrive" while the dashboard is open (for the demo).
const INCOMING = [
  {
    id: 101,
    issue: "Damaged road",
    location: "Kankarbagh Colony Gate",
    distance: "0.5 km away",
    reported: "Just now",
    img: "/images/damaged-road-4.jpg",
    description: "A large pothole has formed right at the colony gate.",
    status: "open",
  },
  {
    id: 102,
    issue: "Unmanaged market",
    location: "Kankarbagh Vegetable Market",
    distance: "1.3 km away",
    reported: "Just now",
    img: "/images/market-3.jpg",
    description: "Stalls have spread onto the main road.",
    status: "open",
  },
  {
    id: 103,
    issue: "Dirty river",
    location: "Gai Ghat Steps",
    distance: "2.5 km away",
    reported: "Just now",
    img: "/images/dirty-river-4.jpg",
    description: "Foul smell and waste floating near the steps.",
    status: "open",
  },
];

const TABS = [
  { key: "open", label: "Nearby" },
  { key: "taken", label: "My pending" },
  { key: "solved", label: "Solved" },
];

/* ---------------- Pieces ---------------- */

function ComplaintImage({ src, alt, issue }) {
  const [failed, setFailed] = useState(false);
  const style = ISSUE_STYLE[issue];

  if (failed || !src) {
    return (
      <div
        className={`flex h-44 w-full items-center justify-center font-medium text-slate-700 ${style.fallback}`}
      >
        {issue}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-44 w-full object-cover"
    />
  );
}

function StatCard({ label, value, color, note }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="font-medium text-slate-600">{label}</p>
      <p className={`mt-2 text-5xl font-bold tabular-nums ${color}`}>{value}</p>
      <p className="mt-2 text-sm text-slate-500">{note}</p>
    </div>
  );
}

function ComplaintCard({ item, highlighted, onTake, onSolve }) {
  const style = ISSUE_STYLE[item.issue];

  return (
    <article
      id={`complaint-${item.id}`}
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow ${
        highlighted ? "border-slate-900 ring-4 ring-slate-300" : "border-slate-200"
      }`}
    >
      <div className="relative">
        <ComplaintImage
          src={item.img}
          alt={`${item.issue} at ${item.location}`}
          issue={item.issue}
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-sm font-medium ${style.tone}`}
        >
          {item.issue}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-semibold text-slate-900">{item.location}</p>
        <p className="mt-0.5 text-sm text-slate-500">
          {item.distance} · {item.reported}
        </p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-700">
          {item.description}
        </p>

        {item.status === "open" && (
          <button
            type="button"
            onClick={() => onTake(item)}
            className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-slate-700"
          >
            I will solve this
          </button>
        )}

        {item.status === "taken" && item.eta && (
          <p className="mt-4 text-sm text-slate-600">
            Time needed:{" "}
            <span className="font-semibold text-slate-900">{item.eta}</span>
          </p>
        )}

        {item.status === "taken" && (
          <button
            type="button"
            onClick={() => onSolve(item.id)}
            className="mt-4 w-full rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Mark as solved
          </button>
        )}

        {item.status === "solved" && (
          <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-center text-sm font-semibold text-emerald-700">
            ✓ Solved on {item.solvedOn}
          </p>
        )}
      </div>
    </article>
  );
}

/* The form that opens when a volunteer taps "I will solve this". */
function TakeComplaintModal({ item, onClose, onConfirm }) {
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState("days"); // "hours" | "days"
  const [error, setError] = useState("");
  const style = ISSUE_STYLE[item.issue];

  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // stop the page behind from scrolling
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const n = Number(amount);
    if (!amount || !Number.isInteger(n) || n < 1) {
      setError("Enter a whole number of 1 or more.");
      return;
    }
    if (n > 99) {
      setError("Please enter a number below 100.");
      return;
    }
    onConfirm(n, unit);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Take this complaint"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white sm:rounded-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl leading-none text-slate-700 shadow hover:bg-slate-100"
        >
          ×
        </button>

        {/* Complaint information */}
        <ComplaintImage
          src={item.img}
          alt={`${item.issue} at ${item.location}`}
          issue={item.issue}
        />

        <div className="p-5">
          <span
            className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${style.tone}`}
          >
            {item.issue}
          </span>
          <h3 className="mt-3 text-xl font-bold text-slate-900">{item.location}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {item.distance} · Reported {item.reported}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {item.description}
          </p>

          {/* Time input */}
          <form onSubmit={handleSubmit} noValidate className="mt-6 border-t border-slate-100 pt-5">
            <label htmlFor="time-needed" className="block font-medium text-slate-800">
              How much time will you need to fix this?
            </label>

            <div className="mt-2 flex gap-3">
              <input
                id="time-needed"
                type="number"
                inputMode="numeric"
                min="1"
                max="99"
                step="1"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError("");
                }}
                placeholder="e.g. 2"
                className={`w-full rounded-xl border px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-900 ${
                  error ? "border-red-500" : "border-slate-300"
                }`}
              />

              <div className="flex shrink-0 rounded-xl bg-slate-100 p-1">
                {["hours", "days"].map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    aria-pressed={unit === u}
                    className={`rounded-lg px-3 text-sm font-semibold capitalize transition-colors ${
                      unit === u
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-slate-700"
              >
                Confirm and take complaint
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Page ---------------- */

export function VolunteerDashboard({ volunteer = DEFAULT_VOLUNTEER }) {
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [notifications, setNotifications] = useState([]);
  const [tab, setTab] = useState("open");
  const [bellOpen, setBellOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [highlightId, setHighlightId] = useState(null);
  const [selected, setSelected] = useState(null); // complaint in the form

  const incomingIndex = useRef(0);
  const bellRef = useRef(null);

  const solvedCount = complaints.filter((c) => c.status === "solved").length;
  const pendingCount = complaints.filter((c) => c.status === "taken").length;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const shown = complaints.filter((c) => c.status === tab);
  const countFor = (key) => complaints.filter((c) => c.status === key).length;

  /* A new complaint arrives in the volunteer's area. */
  // In a real app, call this when your server pushes a message (WebSocket, SSE or polling).
  const receiveComplaint = () => {
    const next = INCOMING[incomingIndex.current];
    if (!next) return;
    incomingIndex.current += 1;

    const note = {
      id: `n-${next.id}`,
      complaintId: next.id,
      text: `New ${next.issue.toLowerCase()} complaint at ${next.location}`,
      time: "Just now",
      read: false,
    };

    setComplaints((list) => [next, ...list]);
    setNotifications((list) => [note, ...list]);
    setToast(note);
  };

  // Demo: one complaint arrives about 10 seconds after the page opens.
  useEffect(() => {
    const timer = setTimeout(receiveComplaint, 10000);
    return () => clearTimeout(timer);
  }, []);

  // Hide the pop-up message after a few seconds.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Close the notification list when clicking outside it.
  useEffect(() => {
    if (!bellOpen) return;
    const onClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [bellOpen]);

  // "I will solve this" opens the form; confirming there takes the complaint.
  const openTakeForm = (item) => setSelected(item);

  const confirmTake = (amount, unit) => {
    const eta = `${amount} ${amount === 1 ? unit.slice(0, -1) : unit}`;
    setComplaints((list) =>
      list.map((c) =>
        c.id === selected.id ? { ...c, status: "taken", eta } : c
      )
    );
    setSelected(null);
    setTab("taken"); // show it under "My pending"
  };

  const solveComplaint = (id) => {
    const today = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    setComplaints((list) =>
      list.map((c) =>
        c.id === id ? { ...c, status: "solved", solvedOn: today } : c
      )
    );
  };

  // Clicking a notification jumps to that complaint.
  const openNotification = (note) => {
    setNotifications((list) =>
      list.map((n) => (n.id === note.id ? { ...n, read: true } : n))
    );
    setBellOpen(false);
    setToast(null);
    setTab("open");
    setHighlightId(note.complaintId);

    setTimeout(() => {
      document
        .getElementById(`complaint-${note.complaintId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
    setTimeout(() => setHighlightId(null), 2500);
  };

  const markAllRead = () =>
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 md:py-12">
      {/* Pop-up when a new complaint arrives */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white p-4 shadow-lg"
        >
          <p className="font-semibold text-slate-900">New complaint in your area</p>
          <p className="mt-1 text-sm text-slate-600">{toast.text}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => openNotification(toast)}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              View
            </button>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Form that opens when "I will solve this" is tapped */}
      {selected && (
        <TakeComplaintModal
          item={selected}
          onClose={() => setSelected(null)}
          onConfirm={confirmTake}
        />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Hello, {volunteer.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            Volunteering in {volunteer.area}
          </p>
        </div>

        {/* Notification bell */}
        <div ref={bellRef} className="relative">
          <button
            type="button"
            onClick={() => setBellOpen((o) => !o)}
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={bellOpen}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.7 21a2 2 0 0 1-3.4 0" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <p className="font-semibold text-slate-900">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-sm font-medium text-slate-600 hover:text-slate-900"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-slate-500">
                    No notifications yet. We will tell you when a new complaint
                    comes in near you.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => openNotification(n)}
                      className={`flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-slate-50 ${
                        n.read ? "" : "bg-sky-50"
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.read ? "bg-transparent" : "bg-sky-600"
                        }`}
                      />
                      <span>
                        <span className="block text-sm text-slate-800">{n.text}</span>
                        <span className="text-xs text-slate-500">{n.time}</span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Total problems solved"
          value={solvedCount}
          color="text-emerald-600"
          note="Complaints you have fixed so far"
        />
        <StatCard
          label="Problems pending"
          value={pendingCount}
          color="text-amber-600"
          note="Taken by you and still being worked on"
        />
      </div>

      {/* Complaints */}
      <h2 className="mt-10 text-xl font-bold text-slate-900 sm:text-2xl">
        Complaints in your area
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Choose a problem you can fix. It moves to “My pending” once you take it.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              aria-pressed={active}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {t.label} ({countFor(t.key)})
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="mt-6 rounded-xl bg-slate-50 px-4 py-10 text-center text-slate-600">
          {tab === "open" && "No open complaints in your area right now."}
          {tab === "taken" && "You have no pending work. Pick a complaint from Nearby."}
          {tab === "solved" && "You have not solved any complaints yet."}
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <ComplaintCard
              key={item.id}
              item={item}
              highlighted={highlightId === item.id}
              onTake={openTakeForm}
              onSolve={solveComplaint}
            />
          ))}
        </div>
      )}

      {/* Demo helper: remove when your real notifications are connected */}
      <div className="mt-10 border-t border-slate-200 pt-4 text-center">
        <button
          type="button"
          onClick={receiveComplaint}
          disabled={incomingIndex.current >= INCOMING.length}
          className="text-sm font-medium text-slate-500 underline underline-offset-2 hover:text-slate-900 disabled:no-underline disabled:opacity-50"
        >
          Demo: send a new complaint to my area
        </button>
      </div>
    </main>
  );
}

export default VolunteerDashboard;