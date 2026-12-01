import { useState } from "react";

/* ---------------- Options ---------------- */

const ROLES = {
  citizen: {
    label: "Citizen",
    hint: "I want to report a problem",
  },
  volunteer: {
    label: "Volunteer",
    hint: "I want to help fix problems",
  },
};

const SKILLS = [
  "Road repair",
  "River & waste cleanup",
  "Market management",
  "Photography & reporting",
  "Coordination",
  "Other",
];

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  area: "",
  skills: [],
  agree: false,
};

/* ---------------- Small pieces ---------------- */

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}

const inputClass = (error) =>
  `w-full rounded-xl border px-4 py-3 text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-slate-900 ${
    error ? "border-red-500" : "border-slate-300"
  }`;

/* ---------------- Page ---------------- */

export function AuthPage({ onSubmit }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [role, setRole] = useState("citizen"); // "citizen" | "volunteer"
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  const isSignup = mode === "signup";
  const isVolunteer = role === "volunteer";

  const set = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  };

  const toggleSkill = (skill) => {
    const has = values.skills.includes(skill);
    set(
      "skills",
      has ? values.skills.filter((s) => s !== skill) : [...values.skills, skill]
    );
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setDone(false);
  };

  const validate = () => {
    const e = {};
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());

    if (!emailOk) e.email = "Enter a valid email address.";
    if (values.password.length < 8)
      e.password = "Password must be at least 8 characters.";

    if (isSignup) {
      if (!values.name.trim()) e.name = "Please enter your full name.";
      if (!/^\d{10}$/.test(values.phone.trim()))
        e.phone = "Enter a 10-digit mobile number.";
      if (values.confirm !== values.password)
        e.confirm = "Passwords do not match.";
      if (isVolunteer) {
        if (!values.area.trim()) e.area = "Tell us where you can help.";
        if (values.skills.length === 0)
          e.skills = "Choose at least one way you can help.";
      }
      if (!values.agree) e.agree = "Please accept the terms to continue.";
    }
    return e;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const { confirm, password, ...safe } = values;
    if (onSubmit) onSubmit({ mode, role, ...safe });

    setDone(true);
    setValues(EMPTY);
  };

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 md:py-16">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          {isSignup
            ? "Join as a citizen or as a volunteer."
            : "Log in to report or fix problems in your area."}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {/* Login / Sign up switch */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          {[
            ["login", "Log in"],
            ["signup", "Sign up"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => switchMode(key)}
              aria-pressed={mode === key}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                mode === key
                  ? "bg-black text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Who are you? */}
        <p className="mb-2 mt-5 text-sm font-medium text-slate-800">
          {isSignup ? "I am joining as a" : "I am logging in as a"}
        </p>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(ROLES).map(([key, r]) => {
            const active = role === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setRole(key);
                  setErrors({});
                }}
                aria-pressed={active}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? "border-white-900 bg-black text-white border-white shadow-md"
                    : "border-slate-200 bg-white text-slate-800 hover:border-slate-400"
                }`}
              >
                <span className="block font-semibold">{r.label}</span>
                <span
                  className={`mt-0.5 block text-xs ${
                    active ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {r.hint}
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {isSignup && (
            <Field id="name" label="Full name" error={errors.name}>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className={inputClass(errors.name)}
              />
            </Field>
          )}

          <Field id="email" label="Email" error={errors.email}>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="you@example.com"
              className={inputClass(errors.email)}
            />
          </Field>

          {isSignup && (
            <Field id="phone" label="Mobile number" error={errors.phone}>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                value={values.phone}
                onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))}
                placeholder="10-digit number"
                className={inputClass(errors.phone)}
              />
            </Field>
          )}

          <Field id="password" label="Password" error={errors.password}>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                value={values.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder={isSignup ? "At least 8 characters" : "Your password"}
                className={`${inputClass(errors.password)} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500 hover:text-slate-900"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </Field>

          {isSignup && (
            <Field id="confirm" label="Confirm password" error={errors.confirm}>
              <input
                id="confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={values.confirm}
                onChange={(e) => set("confirm", e.target.value)}
                placeholder="Type the password again"
                className={inputClass(errors.confirm)}
              />
            </Field>
          )}

          {/* Extra details only volunteers need */}
          {isSignup && isVolunteer && (
            <>
              <Field id="area" label="Area you can help in" error={errors.area}>
                <input
                  id="area"
                  type="text"
                  value={values.area}
                  onChange={(e) => set("area", e.target.value)}
                  placeholder="e.g. Kankarbagh, Patna"
                  className={inputClass(errors.area)}
                />
              </Field>

              <div>
                <p className="mb-1.5 text-sm font-medium text-slate-800">
                  How can you help?
                </p>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map((skill) => {
                    const active = values.skills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        aria-pressed={active}
                        className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                          active
                            ? "border-emerald-600 bg-blue-600 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
                {errors.skills && (
                  <p className="mt-1.5 text-sm text-red-600">{errors.skills}</p>
                )}
              </div>
            </>
          )}

          {isSignup && (
            <div>
              <label className="flex items-start gap-3 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={values.agree}
                  onChange={(e) => set("agree", e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300"
                />
                <span>I agree to the terms of use and privacy policy.</span>
              </label>
              {errors.agree && (
                <p className="mt-1.5 text-sm text-red-600">{errors.agree}</p>
              )}
            </div>
          )}

          {!isSignup && (
            <div className="text-right">
              <a
                href="/forgot-password"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Forgot password?
              </a>
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-black px-4 py-3 font-semibold text-white transition-colors hover:bg-slate-700"
          >
            {isSignup
              ? `Create ${ROLES[role].label.toLowerCase()} account`
              : `Log in as ${ROLES[role].label.toLowerCase()}`}
          </button>

          {done && (
            <p
              role="status"
              className="rounded-lg bg-emerald-50 px-4 py-3 text-center text-sm text-emerald-700"
            >
              {isSignup
                ? "Account created! You can log in now."
                : "Logged in successfully."}
            </p>
          )}
        </form>
      </div>

      <p className="mt-5 text-center text-sm text-slate-600">
        {isSignup ? "Already have an account?" : "New here?"}{" "}
        <button
          type="button"
          onClick={() => switchMode(isSignup ? "login" : "signup")}
          className="font-semibold text-slate-900 underline underline-offset-2"
        >
          {isSignup ? "Log in" : "Create an account"}
        </button>
      </p>
    </main>
  );
}

export default AuthPage;