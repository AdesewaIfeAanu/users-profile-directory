import React, { useEffect, useMemo, useState } from "react";

// React + Tailwind app per your brief.
// - Fetches from https://jsonplaceholder.typicode.com/users
// - Card grid with Name, Email, Company, City
// - Details toggle (phone, website, address)
// - Search by name/username, filter by city/company
// - Loading & error states
// - Dark mode toggle (persists to localStorage)

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [company, setCompany] = useState("");

  const [expanded, setExpanded] = useState(() => new Set());

  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return localStorage.getItem("theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  });

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const controller = new AbortController();
    async function run() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch("https://jsonplaceholder.typicode.com/users", { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status} — ${res.statusText}`);
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Failed to fetch users");
      } finally {
        setLoading(false);
      }
    }
    run();
    return () => controller.abort();
  }, []);

  const cities = useMemo(() => Array.from(new Set(users.map(u => u?.address?.city).filter(Boolean))).sort(), [users]);
  const companies = useMemo(() => Array.from(new Set(users.map(u => u?.company?.name).filter(Boolean))).sort(), [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter(u => {
      const matchesQ = !q || u.name?.toLowerCase().includes(q) || u.username?.toLowerCase().includes(q);
      const matchesCity = !city || u.address?.city === city;
      const matchesCompany = !company || u.company?.name === company;
      return matchesQ && matchesCity && matchesCompany;
    });
  }, [users, search, city, company]);

  function toggleExpand(id) {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-900 dark:text-slate-100">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60 border-b border-slate-200 dark:bg-slate-900/70 dark:supports-[backdrop-filter]:bg-slate-900/50 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-slate-900 text-white grid place-content-center font-bold dark:bg-white dark:text-slate-900">UP</div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">User Profile Directory</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">JSONPlaceholder → Users</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={theme === "dark"}
                  onChange={(e) => setTheme(e.target.checked ? "dark" : "light")}
                />
                <span className="relative inline-flex h-6 w-11 items-center rounded-full bg-slate-300 transition-colors peer-checked:bg-slate-800">
                  <span className="absolute left-1 peer-checked:left-6 h-4 w-4 rounded-full bg-white shadow transition-all" />
                </span>
                <span>{theme === "dark" ? "Dark" : "Light"}</span>
              </label>
              <a href="#directory" className="text-sm px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">Skip to content</a>
            </div>
          </div>
        </header>

        {/* Main */}
        <main id="directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Controls */}
          <section className="grid gap-3 md:grid-cols-3 md:gap-4 mb-6">
            <div className="md:col-span-1">
              <label htmlFor="search" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Search (name or username)</label>
              <input
                id="search"
                type="text"
                placeholder="e.g., Leanne or Bret"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="mt-1 w-full rounded-xl border-slate-300 focus:border-slate-500 focus:ring-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:placeholder:text-slate-400"
              />
            </div>
            <div>
              <label htmlFor="cityFilter" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Filter by City</label>
              <select
                id="cityFilter"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border-slate-300 focus:border-slate-500 focus:ring-slate-500 dark:bg-slate-800 dark:border-slate-700"
              >
                <option value="">All cities</option>
                {cities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="companyFilter" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Filter by Company</label>
              <select
                id="companyFilter"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="mt-1 w-full rounded-xl border-slate-300 focus:border-slate-500 focus:ring-slate-500 dark:bg-slate-800 dark:border-slate-700"
              >
                <option value="">All companies</option>
                {companies.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </section>

          {/* Status */}
          {loading && (
            <section className="my-6 flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle className="opacity-25" cx="12" cy="12" r="10" />
                <path className="opacity-75" d="M4 12a8 8 0 018-8" />
              </svg>
              <span>Loading users…</span>
            </section>
          )}

          {error && (
            <section className="my-6 rounded-xl border border-red-200 bg-red-50 text-red-700 p-4 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300">
              <strong className="block font-semibold">Failed to load users.</strong>
              <span className="block text-sm mt-1">{error}</span>
              <button
                onClick={() => {
                  setError("");
                  setLoading(true);
                  // Re-run fetch
                  fetch("https://jsonplaceholder.typicode.com/users")
                    .then(r => {
                      if (!r.ok) throw new Error(`HTTP ${r.status}`);
                      return r.json();
                    })
                    .then(d => setUsers(Array.isArray(d) ? d : []))
                    .catch(e => setError(e.message || "Failed to fetch users"))
                    .finally(() => setLoading(false));
                }}
                className="mt-3 inline-flex items-center justify-center rounded-lg border border-red-300 px-3 py-1.5 hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900/30"
              >
                Retry
              </button>
            </section>
          )}

          {/* Cards grid */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map(u => (
              <article key={u.id} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow transition-shadow dark:bg-slate-800 dark:border-slate-700">
                <header className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold leading-tight">{u.name ?? "—"}</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{u.username ? `@${u.username}` : ""}</p>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-slate-100 grid place-content-center font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-100">
                    {(u.name?.charAt(0) || "?")}
                  </div>
                </header>

                <dl className="mt-4 space-y-1 text-sm">
                  <div className="flex justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">Email</dt><dd className="font-medium text-slate-800 dark:text-slate-100 truncate max-w-[60%]"><a className="underline" href={`mailto:${encodeURIComponent(u.email ?? "")}`}>{u.email ?? "—"}</a></dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">Company</dt><dd className="font-medium text-slate-800 dark:text-slate-100">{u.company?.name ?? "—"}</dd></div>
                  <div className="flex justify-between gap-2"><dt className="text-slate-500 dark:text-slate-400">City</dt><dd className="font-medium text-slate-800 dark:text-slate-100">{u.address?.city ?? "—"}</dd></div>
                </dl>

                {/* Details toggle */}
                <div className="mt-4">
                  <button
                    aria-expanded={expanded.has(u.id)}
                    onClick={() => toggleExpand(u.id)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
                  >
                    {expanded.has(u.id) ? "Hide details" : "View details"}
                    <svg className={`h-4 w-4 transition-transform ${expanded.has(u.id) ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {expanded.has(u.id) && (
                    <div className="mt-3 text-sm">
                      <p><span className="text-slate-500 dark:text-slate-400">Phone:</span> <span className="font-medium">{u.phone ?? "—"}</span></p>
                      {u.website && (
                        <p>
                          <span className="text-slate-500 dark:text-slate-400">Website:</span>{" "}
                          <a className="font-medium underline" href={`https://${String(u.website).replace(/^https?:\/\//i, "")}`} target="_blank" rel="noreferrer">
                            {String(u.website).replace(/^https?:\/\//i, "")}
                          </a>
                        </p>
                      )}
                      <p>
                        <span className="text-slate-500 dark:text-slate-400">Address:</span>{" "}
                        <span className="font-medium">
                          {[u.address?.street, u.address?.suite, u.address?.city].filter(Boolean).join(", ")}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </section>

          {/* Empty state */}
          {!loading && !error && filtered.length === 0 && (
            <section className="mt-10 text-center text-slate-500 dark:text-slate-400">
              <div className="mx-auto w-fit rounded-2xl border border-slate-200 bg-white px-6 py-8 dark:bg-slate-800 dark:border-slate-700">
                <p className="text-lg font-medium">No users match your filters.</p>
                <p className="text-sm">Try clearing search or selecting a different city/company.</p>
                <button
                  onClick={() => { setSearch(""); setCity(""); setCompany(""); }}
                  className="mt-4 inline-flex items-center justify-center rounded-xl border border-slate-300 px-4 py-2 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
                >
                  Clear filters
                </button>
              </div>
            </section>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>
            Built for the Week One Project •{" "}
            <a className="underline" href="https://jsonplaceholder.typicode.com/users" target="_blank" rel="noreferrer">
              JSONPlaceholder Users API
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
