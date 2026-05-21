"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlaneTakeoff,
  PlaneLanding,
  Calendar,
  Users,
  Compass,
  Lock,
  LogOut,
  Sparkles,
  ArrowRight,
  IndianRupee,
  ChevronDown,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { airportDatabase, AirportCoords } from "@/lib/price-engine/engine";

// Dynamically import Globe to avoid SSR issues
const Globe = dynamic(() => import("@/components/Globe"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#050816]" />,
});

const LOADING_MESSAGES = [
  "Connecting to global aviation distribution networks...",
  "Querying SerpAPI Google Flights database...",
  "Resolving Booking.com destination ID...",
  "Fetching current flight schedules and pricing...",
  "Fetching guest ratings and hotel property lists...",
  "Computing cartesian matrix combinations...",
  "Sorting and filtering flight × hotel results...",
  "Configuring 3D flight path vectors on terminal radar...",
];

// Sorted list of all airports for the combobox
const AIRPORTS: AirportCoords[] = Object.values(airportDatabase).sort((a, b) =>
  a.city.localeCompare(b.city)
);

// ─── Airport Combobox Component ───────────────────────────────────────────────
interface AirportComboboxProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  placeholder: string;
  accentClass: string;
  borderFocusClass: string;
  value: string;
  onChange: (code: string) => void;
  exclude?: string;
}

function AirportCombobox({
  id,
  label,
  icon,
  placeholder,
  accentClass,
  borderFocusClass,
  value,
  onChange,
  exclude,
}: AirportComboboxProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = value ? airportDatabase[value] : null;

  const filtered = AIRPORTS.filter((a) => {
    if (a.code === exclude) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      a.code.toLowerCase().includes(q) ||
      a.city.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q)
    );
  });

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const handleSelect = (airport: AirportCoords) => {
    onChange(airport.code);
    setQuery("");
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setQuery("");
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <label
        htmlFor={id}
        className="text-[10px] uppercase tracking-wider text-[#64748B] block mb-1"
      >
        {label}
      </label>

      {/* Trigger button */}
      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 py-2 pl-3 pr-3 text-sm text-left transition-all ${
          open ? `${borderFocusClass} bg-white/10` : "hover:border-white/10"
        }`}
      >
        <span className={`shrink-0 ${accentClass}`}>{icon}</span>
        {selected ? (
          <span className="flex-1 min-w-0 flex items-baseline gap-1.5">
            <span className={`font-mono font-bold text-xs ${accentClass}`}>
              {selected.code}
            </span>
            <span className="text-[#E5E7EB] text-xs truncate">{selected.city}</span>
          </span>
        ) : (
          <span className="flex-1 text-[#64748B] text-xs">{placeholder}</span>
        )}
        <span className="flex items-center gap-1 shrink-0">
          {selected && (
            <span
              onClick={handleClear}
              className="text-[#64748B] hover:text-rose-400 cursor-pointer p-0.5 rounded transition-colors"
            >
              <X className="h-3 w-3" />
            </span>
          )}
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#64748B] transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-1 w-full min-w-[260px] rounded-xl border border-white/10 bg-[#0d1526] shadow-2xl shadow-black/60 overflow-hidden"
          >
            {/* Search input */}
            <div className="border-b border-white/5 px-3 py-2">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city, airport or IATA code…"
                className="w-full bg-transparent text-xs text-[#E5E7EB] placeholder:text-[#64748B] outline-none"
              />
            </div>

            {/* Results */}
            <ul className="max-h-52 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <li className="px-4 py-3 text-xs text-[#64748B] text-center">
                  No airports found
                </li>
              ) : (
                filtered.map((airport) => (
                  <li key={airport.code}>
                    <button
                      type="button"
                      onClick={() => handleSelect(airport)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/5 transition-colors ${
                        airport.code === value ? "bg-white/5" : ""
                      }`}
                    >
                      <span className={`font-mono font-bold text-xs w-8 shrink-0 ${accentClass}`}>
                        {airport.code}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="text-xs text-[#E5E7EB] block truncate">{airport.city}</span>
                        <span className="text-[10px] text-[#64748B] block truncate">{airport.name}</span>
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Home() {
  const router = useRouter();
  const { user, idToken, loginWithGoogle, loginWithEmail, registerWithEmail, logout } = useAuth();

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [travelerCount, setTravelerCount] = useState(1);
  const [budgetINR, setBudgetINR] = useState<number | "">("");

  const [authMode, setAuthMode] = useState<"search" | "login" | "register">("search");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [isSearching, setIsSearching] = useState(false);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [searchError, setSearchError] = useState("");

  const [dimensions, setDimensions] = useState(() => ({
    width: typeof window !== "undefined" ? window.innerWidth : 1200,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isSearching) return;
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [isSearching]);

  const handleGoogleLogin = async () => {
    setAuthError("");
    try {
      await loginWithGoogle();
      setAuthMode("search");
    } catch (e: unknown) {
      setAuthError((e as Error).message || "Failed to sign in with Google");
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      if (authMode === "login") {
        await loginWithEmail(authEmail, authPassword);
      } else {
        await registerWithEmail(authEmail, authPassword);
      }
      setAuthMode("search");
      setAuthEmail("");
      setAuthPassword("");
    } catch (e: unknown) {
      setAuthError((e as Error).message || "Authentication failed. Please verify credentials.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError("");

    if (!user) {
      setAuthMode("login");
      return;
    }
    if (!origin || !destination) {
      setSearchError("Please select both origin and destination airports.");
      return;
    }
    if (origin === destination) {
      setSearchError("Origin and destination airports must be different.");
      return;
    }
    if (!departureDate || !returnDate || travelerCount < 1) {
      setSearchError("Please specify all search parameters.");
      return;
    }

    // Persist budget for results page filtering
    if (budgetINR !== "" && Number(budgetINR) > 0) {
      sessionStorage.setItem("tripBudgetINR", String(budgetINR));
    } else {
      sessionStorage.removeItem("tripBudgetINR");
    }

    setCurrentMessageIndex(0);
    setIsSearching(true);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ origin, destination, departureDate, returnDate, travelerCount }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Aviation search failed");
      router.push(`/results/${data.searchId}`);
    } catch (e: unknown) {
      console.error(e);
      setSearchError((e as Error).message || "Failed to scan aviation routes.");
      setIsSearching(false);
    }
  };

  return (
    <div className="relative min-h-screen w-screen overflow-hidden bg-[#050816] font-figtree">
      {/* Globe Background */}
      <div className="absolute inset-0 z-0">
        <Globe width={dimensions.width} height={dimensions.height} autoRotate={true} />
      </div>
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#050816]/60 via-[#050816]/75 to-[#050816]/90 backdrop-blur-[1px]" />

      {/* Navbar */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-4 md:px-12">
        <div className="flex items-center gap-2">
          <Compass className="h-6 w-6 text-cyan-400 animate-pulse" />
          <span className="text-lg tracking-widest text-[#E5E7EB] font-light">
            TRIP<span className="text-cyan-400">SEARCH</span>
          </span>
        </div>
        <div>
          {user ? (
            <div className="flex items-center gap-4">
              <span className="hidden text-xs text-[#64748B] md:inline">Terminal ID: {user.email}</span>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-[#E5E7EB] transition-all hover:bg-white/10 hover:border-white/20"
              >
                <LogOut className="h-3 w-3 text-cyan-400" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthMode("login")}
              className="flex items-center gap-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5 text-xs text-cyan-400 transition-all hover:bg-cyan-500/10 hover:border-cyan-500/30"
            >
              <Lock className="h-3 w-3" />
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Card */}
      <main className="relative z-20 flex min-h-screen items-center justify-center px-4 py-20">
        <AnimatePresence mode="wait">
          {authMode === "search" ? (
            <motion.div
              key="search-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="glass-card w-full max-w-xl rounded-2xl p-6 md:p-8"
            >
              <div className="mb-6 text-center">
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-cyan-400 font-medium">
                  <Sparkles className="h-3 w-3" /> Cost Explorer
                </span>
                <h1 className="mt-2 text-3xl md:text-4xl text-[#E5E7EB] font-light tracking-wide">
                  TripSearch Terminal
                </h1>
                <p className="mt-1.5 text-xs text-[#64748B]">
                  Select airports and travel dates to compute flight × hotel combinations
                </p>
              </div>

              <form onSubmit={handleSearchSubmit} className="space-y-4">
                {/* Airport Selectors */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AirportCombobox
                    id="origin-airport"
                    label="Origin Airport"
                    icon={<PlaneTakeoff className="h-4 w-4" />}
                    placeholder="Select departure airport"
                    accentClass="text-cyan-400"
                    borderFocusClass="border-cyan-500/50"
                    value={origin}
                    onChange={setOrigin}
                    exclude={destination}
                  />
                  <AirportCombobox
                    id="destination-airport"
                    label="Destination Airport"
                    icon={<PlaneLanding className="h-4 w-4" />}
                    placeholder="Select arrival airport"
                    accentClass="text-green-400"
                    borderFocusClass="border-green-500/50"
                    value={destination}
                    onChange={setDestination}
                    exclude={origin}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="relative">
                    <label className="text-[10px] uppercase tracking-wider text-[#64748B] block mb-1">
                      Departure Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
                      <input
                        type="date"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        className="w-full rounded-lg border border-white/5 bg-white/5 py-2 pl-10 pr-3 text-sm text-[#E5E7EB] focus:border-cyan-500/50 focus:outline-none transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="text-[10px] uppercase tracking-wider text-[#64748B] block mb-1">
                      Return Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
                      <input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full rounded-lg border border-white/5 bg-white/5 py-2 pl-10 pr-3 text-sm text-[#E5E7EB] focus:border-cyan-500/50 focus:outline-none transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <label className="text-[10px] uppercase tracking-wider text-[#64748B] block mb-1">
                      Travelers
                    </label>
                    <div className="relative">
                      <Users className="absolute left-3 top-3 h-4 w-4 text-[#64748B]" />
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={travelerCount}
                        onChange={(e) =>
                          setTravelerCount(Math.max(1, parseInt(e.target.value) || 1))
                        }
                        className="w-full rounded-lg border border-white/5 bg-white/5 py-2 pl-10 pr-3 text-sm text-[#E5E7EB] focus:border-cyan-500/50 focus:outline-none transition-all"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Budget Field */}
                <div className="relative">
                  <label className="text-[10px] uppercase tracking-wider text-[#64748B] block mb-1">
                    Max Budget (INR){" "}
                    <span className="text-[#3d5070] normal-case font-normal">— optional, hides combos above this</span>
                  </label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-3 h-4 w-4 text-amber-400/70" />
                    <input
                      type="number"
                      min="0"
                      step="5000"
                      placeholder="e.g. 150000  (leave blank for no limit)"
                      value={budgetINR}
                      onChange={(e) =>
                        setBudgetINR(
                          e.target.value === "" ? "" : Math.max(0, parseInt(e.target.value) || 0)
                        )
                      }
                      className="w-full rounded-lg border border-white/5 bg-white/5 py-2 pl-10 pr-4 text-sm text-[#E5E7EB] placeholder:text-[#64748B] focus:border-amber-500/50 focus:bg-white/10 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {searchError && (
                  <p className="text-xs text-rose-500 text-center font-light">{searchError}</p>
                )}

                <button
                  type="submit"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 py-3 text-sm font-medium tracking-widest text-[#E5E7EB] transition-all hover:bg-cyan-500 focus:outline-none hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                >
                  SCAN AVIATION ROUTES
                  <ArrowRight className="h-4 w-4" />
                </button>

                {!user && (
                  <p className="text-[10px] text-center text-[#64748B] mt-2">
                    🔑 Authenticated session required. You will be prompted to log in.
                  </p>
                )}
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="auth-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="glass-card w-full max-w-md rounded-2xl p-6 md:p-8"
            >
              <div className="mb-6 text-center">
                <Compass className="mx-auto h-8 w-8 text-cyan-400" />
                <h2 className="mt-3 text-2xl font-light text-[#E5E7EB]">
                  {authMode === "login" ? "Terminal Authentication" : "Register Security Code"}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  {authMode === "login"
                    ? "Enter terminal credentials to decrypt route scanning"
                    : "Create new user ID for flight calculation logs"}
                </p>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#64748B] block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full rounded-lg border border-white/5 bg-white/5 px-4 py-2 text-sm text-[#E5E7EB] placeholder:text-[#64748B] focus:border-cyan-500/50 focus:outline-none transition-all"
                    placeholder="name@agency.com"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-[#64748B] block mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full rounded-lg border border-white/5 bg-white/5 px-4 py-2 text-sm text-[#E5E7EB] placeholder:text-[#64748B] focus:border-cyan-500/50 focus:outline-none transition-all"
                    placeholder="••••••••"
                    required
                  />
                </div>

                {authError && (
                  <p className="text-xs text-rose-500 text-center font-light">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-xl bg-cyan-600 py-2.5 text-sm font-medium tracking-wide text-[#E5E7EB] hover:bg-cyan-500 transition-all disabled:opacity-50"
                >
                  {authLoading
                    ? "Verifying..."
                    : authMode === "login"
                    ? "Decipher Terminal"
                    : "Authorize ID"}
                </button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/5" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-[#0b1120] px-2 text-[#64748B]">Or OAuth</span>
                </div>
              </div>

              <button
                onClick={handleGoogleLogin}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm text-[#E5E7EB] hover:bg-white/10 transition-all"
              >
                <svg className="h-4 w-4 mr-1" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 14.99 0 12 0 7.35 0 3.37 2.67 1.43 6.56l3.85 2.99c.9-2.7 3.42-4.51 6.72-4.51z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.7-4.99 3.7-8.62z" />
                  <path fill="#FBBC05" d="M5.28 14.49c-.23-.69-.36-1.42-.36-2.19s.13-1.5.36-2.19L1.43 7.12C.52 8.95 0 10.98 0 13.12s.52 4.17 1.43 6l3.85-2.99c-.9-2.7-3.42-4.51-6.72-4.51z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.73-2.89c-1.1.74-2.51 1.18-4.2 1.18-3.3 0-5.82-1.81-6.72-4.51L1.43 17.8C3.37 21.69 7.35 24 12 24z" />
                </svg>
                Sign In with Google
              </button>

              <div className="mt-6 text-center text-xs">
                {authMode === "login" ? (
                  <p className="text-[#64748B]">
                    No terminal access?{" "}
                    <button onClick={() => setAuthMode("register")} className="text-cyan-400 hover:underline">
                      Create security credentials
                    </button>
                  </p>
                ) : (
                  <p className="text-[#64748B]">
                    Already registered?{" "}
                    <button onClick={() => setAuthMode("login")} className="text-cyan-400 hover:underline">
                      Verify key credentials
                    </button>
                  </p>
                )}
                <button
                  onClick={() => { setAuthMode("search"); setAuthError(""); }}
                  className="mt-3 text-xs text-[#64748B] hover:text-[#E5E7EB] block mx-auto hover:underline"
                >
                  Return to terminal controls
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isSearching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050816] font-mono px-4 text-center"
          >
            <div className="radar-pulse w-24 h-24 rounded-full border border-cyan-500/20 bg-cyan-500/5 mb-16 flex items-center justify-center">
              <Compass className="h-10 w-10 text-cyan-400 animate-spin" style={{ animationDuration: "10s" }} />
            </div>

            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ repeat: Infinity, duration: 1.5, repeatType: "reverse" }}
              className="max-w-md"
            >
              <span className="text-[10px] tracking-widest text-[#64748B] uppercase">
                Aviation Terminal Scanning
              </span>
              <div className="h-16 mt-4 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={currentMessageIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                    className="text-sm md:text-base text-cyan-300 font-light leading-relaxed"
                  >
                    {LOADING_MESSAGES[currentMessageIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </motion.div>

            <div className="mt-8 flex gap-1.5 justify-center">
              {LOADING_MESSAGES.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 w-6 rounded-full transition-all duration-500 ${
                    idx <= currentMessageIndex
                      ? "bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.7)]"
                      : "bg-white/5"
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
