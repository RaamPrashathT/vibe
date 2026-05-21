"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";

import {
  Plane,
  Building,
  MapPin,
  ExternalLink,
  Compass,
  ArrowLeft,
  Calendar,
  Users,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Filter,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { SearchResult, FlightOption, HotelOption } from "@/lib/price-engine/engine";

// Dynamically import Globe to disable SSR
const Globe = dynamic(() => import("@/components/Globe"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#050816] flex items-center justify-center text-[#64748B]" />,
});

export default function Results() {
  const params = useParams();
  const router = useRouter();
  const searchId = params.id as string;
  const { user, loading: authLoading } = useAuth();

  const [data, setData] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeComboIdx, setActiveComboIdx] = useState(0);
  const [budgetINR, setBudgetINR] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = sessionStorage.getItem("tripBudgetINR");
    if (!stored) return null;
    const parsed = parseInt(stored, 10);
    return !isNaN(parsed) && parsed > 0 ? parsed : null;
  });
  const [budgetDismissed, setBudgetDismissed] = useState(false);

  // Protected route check
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/");
    }
  }, [user, authLoading, router]);

  // Load results from Firestore
  useEffect(() => {
    if (!searchId || !user) return;

    const fetchResults = async () => {
      try {
        setLoading(true);
        let docSnapExists = false;
        let docSnapData: SearchResult | null = null;

        if (db) {
          const docRef = doc(db, "searches", searchId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            docSnapExists = true;
            docSnapData = docSnap.data() as SearchResult;
          }
        }

        if (docSnapExists && docSnapData) {
          setData(docSnapData);
        } else {
          // Fallback check: fetch via API if direct Firestore read fails
          const token = await user.getIdToken();
          const apiRes = await fetch(`/api/search/${searchId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const apiData = await apiRes.json();
          if (apiRes.ok && apiData.results) {
            setData(apiData.results as SearchResult);
          } else {
            setError(apiData.error || "Search result not found");
          }
        }
      } catch (err: unknown) {
        console.error("Error loading search results:", err);
        setError("Failed to fetch calculation from database.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [searchId, user]);

  if (authLoading || loading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#050816] text-[#E5E7EB] font-mono">
        <Compass className="h-12 w-12 text-cyan-400 animate-spin mb-4" />
        <span className="text-xs uppercase tracking-widest text-[#64748B]">
          Decrypting Flight & Hotel Matrices...
        </span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#050816] text-[#E5E7EB] px-4">
        <span className="text-rose-500 font-light text-sm mb-4">⚠️ Error: {error || "No results found"}</span>
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-4 py-2 text-xs text-[#E5E7EB] hover:bg-white/10 transition-all"
        >
          <ArrowLeft className="h-3 w-3" /> Return to Terminal
        </button>
      </div>
    );
  }

  // Derived state — apply budget filter when set
  const USD_TO_INR = 83.5;

  // Format currency
  const formatINR = (val: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);

  const hotelAmountINR = (hotelOption: HotelOption, usdAmount: number, originalAmount?: number) => {
    if (hotelOption.originalCurrency === "INR" && originalAmount && originalAmount > 0) {
      return Math.round(originalAmount);
    }

    if (hotelOption.currency === "INR") {
      return Math.round(usdAmount);
    }

    if (!hotelOption.currency && !hotelOption.originalCurrency && usdAmount >= 1000) {
      return Math.round(usdAmount);
    }

    return Math.round(usdAmount * USD_TO_INR);
  };

  const flightAmountINR = (flightOption: FlightOption) => {
    if (flightOption.originalCurrency === "INR" && flightOption.originalPrice && flightOption.originalPrice > 0) {
      return Math.round(flightOption.originalPrice);
    }

    if (flightOption.currency === "INR") {
      return Math.round(flightOption.price);
    }

    if (!flightOption.currency && !flightOption.originalCurrency && flightOption.price > 5000) {
      return Math.round(flightOption.price);
    }

    return Math.round(flightOption.price * USD_TO_INR);
  };

  const comboTotalINR = (combo: SearchResult["combinations"][number]) => {
    const comboFlight = data.flights.find((f) => f.id === combo.flightId);
    const comboHotel = data.hotels.find((h) => h.id === combo.hotelId);
    if (!comboFlight || !comboHotel) return combo.totalINR;

    return Math.round(
      flightAmountINR(comboFlight) +
        hotelAmountINR(comboHotel, comboHotel.totalPrice, comboHotel.originalTotalPrice)
    );
  };

  const allCombos = data.combinations;
  const combos = budgetINR !== null
    ? allCombos.filter((c) => comboTotalINR(c) <= budgetINR)
    : allCombos;

  // Keep active index in bounds when filter changes
  const clampedIdx = Math.min(activeComboIdx, Math.max(0, combos.length - 1));
  const currentCombo = combos[clampedIdx];
  const flight = currentCombo
    ? (data.flights.find((f) => f.id === currentCombo.flightId) as FlightOption)
    : null;
  const hotel = currentCombo
    ? (data.hotels.find((h) => h.id === currentCombo.hotelId) as HotelOption)
    : null;

  // Empty state when budget filters out everything
  if (combos.length === 0 && budgetINR !== null) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-[#050816] text-[#E5E7EB] px-4 text-center">
        <Filter className="h-10 w-10 text-amber-400/60" />
        <h2 className="text-lg font-light">No combos within your budget</h2>
        <p className="text-xs text-[#64748B] max-w-sm">
          Your max budget of{" "}
          <span className="text-amber-400">{formatINR(budgetINR)}</span> filters out all{" "}
          {allCombos.length} combinations for this route. Try raising the budget or changing dates.
        </p>
        <div className="flex gap-3 mt-2">
          <button
            onClick={() => setBudgetINR(null)}
            className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-4 py-2 text-xs text-amber-400 hover:bg-amber-500/20 transition-all"
          >
            Remove budget filter
          </button>
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-4 py-2 text-xs text-[#E5E7EB] hover:bg-white/10 transition-all"
          >
            <ArrowLeft className="h-3 w-3" /> New Search
          </button>
        </div>
      </div>
    );
  }

  if (!flight || !hotel) return null;

  const currentTotalINR = comboTotalINR(currentCombo);
  const flightTotalINR = flightAmountINR(flight);
  const hotelNightlyINR = hotelAmountINR(hotel, hotel.pricePerNight, hotel.originalPricePerNight);
  const hotelTotalINR = hotelAmountINR(hotel, hotel.totalPrice, hotel.originalTotalPrice);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#050816] text-[#E5E7EB] font-figtree">
      {/* Top Navbar */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/5 bg-[#0B1120]/80 px-6 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/")}
            className="flex items-center justify-center rounded-lg border border-white/5 bg-white/5 p-2 text-[#64748B] hover:text-[#E5E7EB] hover:bg-white/10 transition-all"
            title="Return to search inputs"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <span className="text-xs uppercase tracking-widest text-[#64748B]">Search Session</span>
            <h2 className="text-sm font-light text-[#E5E7EB]">
              {data.origin.name} ({data.origin.code}) <span className="text-cyan-400">→</span> {data.destination.name} ({data.destination.code})
            </h2>
          </div>
        </div>

        <div className="hidden items-center gap-6 text-xs text-[#64748B] md:flex">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              {data.departureDate} to {data.returnDate}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-green-400" />
            <span>
              {data.travelerCount} traveler{data.travelerCount > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </header>

      {/* Primary Split Viewport */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* DESKTOP SIDEBAR: 30% width */}
        <aside className="hidden md:w-[30%] md:max-w-[380px] md:min-w-[280px] shrink-0 border-r border-white/5 bg-[#0B1120]/30 p-4 md:flex md:flex-col overflow-y-auto z-20">
          <div className="mb-3 px-1 flex justify-between items-center shrink-0">
            <span className="text-[10px] uppercase tracking-widest text-[#64748B]">Ranked Combos</span>
            <div className="flex items-center gap-1.5">
              {budgetINR !== null && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                  <Filter className="h-2.5 w-2.5" />
                  &lt;{formatINR(budgetINR)}
                </span>
              )}
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {combos.length}{budgetINR !== null ? ` / ${allCombos.length}` : ""} Options
              </span>
            </div>
          </div>

          {/* Budget active banner */}
          {budgetINR !== null && !budgetDismissed && (
            <div className="mb-3 rounded-lg bg-amber-500/5 border border-amber-500/20 px-3 py-2 flex items-start gap-2 shrink-0">
              <Filter className="h-3 w-3 text-amber-400 mt-0.5 shrink-0" />
              <p className="text-[10px] text-amber-300/80 flex-1">
                Showing combos under <strong>{formatINR(budgetINR)}</strong>.{" "}
                <button onClick={() => setBudgetINR(null)} className="underline hover:text-amber-300">Remove</button>
              </p>
              <button onClick={() => setBudgetDismissed(true)} className="text-[#64748B] hover:text-[#E5E7EB]">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <div className="space-y-3 flex-1 overflow-y-auto pr-1">
            {combos.map((combo, idx) => {
              const fOpt = data.flights.find((f) => f.id === combo.flightId)!;
              const hOpt = data.hotels.find((h) => h.id === combo.hotelId)!;
              const isActive = idx === activeComboIdx;

              return (
                <div
                  key={combo.id}
                  onClick={() => setActiveComboIdx(idx)}
                  className={`glass-panel cursor-pointer rounded-xl p-4 transition-all duration-300 ${
                    isActive
                      ? "border-l-4 border-l-blue-500 bg-[#111827] shadow-[0_0_15px_rgba(37,99,235,0.12)] border-y-white/10 border-r-white/10"
                      : "hover:border-white/15 hover:-translate-y-0.5"
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[9px] uppercase tracking-wider text-[#64748B]">
                      {idx === 0 ? "🏆 CHEAPEST" : `Combo #${idx + 1}`}
                    </span>
                    <div className="text-right">
                      {/* Price styling (slightly tight price spacing) */}
                      <span className="text-sm font-light text-[#E5E7EB] tracking-tight block">
                        {formatINR(comboTotalINR(combo))}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-1.5 mt-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#E5E7EB]">
                      <Plane className="h-3 w-3 text-cyan-400 shrink-0" />
                      <span className="truncate">{fOpt.airline}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#E5E7EB]">
                      <Building className="h-3 w-3 text-green-400 shrink-0" />
                      <span className="truncate">{hOpt.name}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* DETAIL VIEWPORT: 70% width on Desktop, 100% on Mobile */}
        <main className="flex flex-1 flex-col overflow-y-auto md:relative">
          
          {/* Top Half: 3D Globe Path representation */}
          <div className="relative h-[280px] md:h-[360px] w-full shrink-0 border-b border-white/5 bg-[#050816]/95">
            <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
              <Globe
                origin={data.origin}
                destination={data.destination}
                width={700}
                height={350}
                autoRotate={false}
              />
            </div>
            
            {/* Visual radar frame overlay */}
            <div className="absolute inset-x-4 bottom-4 z-10 flex justify-between pointer-events-none">
              <div className="rounded-lg bg-black/40 px-3 py-1.5 text-[9px] font-mono uppercase tracking-widest text-[#64748B] backdrop-blur-sm border border-white/5">
                Flight Vector: {data.origin.code} <span className="text-cyan-400">→</span> {data.destination.code}
              </div>
              <div className="rounded-lg bg-black/40 px-3 py-1.5 text-[9px] font-mono uppercase tracking-widest text-[#64748B] backdrop-blur-sm border border-white/5">
                Path Distance: {Math.round(
                  Math.sqrt(
                    Math.pow(data.origin.lat - data.destination.lat, 2) +
                      Math.pow(data.origin.lng - data.destination.lng, 2)
                  ) * 111
                )} km
              </div>
            </div>
          </div>

          {/* Bottom Half: Detailed Info Display */}
          <div className="flex-1 p-4 md:p-6 space-y-6 overflow-y-auto">
            {/* Combo Summary Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-cyan-400">
                  <Sparkles className="h-3 w-3" /> Selected Combo #{clampedIdx + 1}
                </span>
                <h1 className="text-xl md:text-2xl text-[#E5E7EB] font-light mt-1">
                  Complete Flight & Hotel Combo
                </h1>
              </div>
              
              <div className="rounded-xl bg-white/5 border border-white/10 px-6 py-3 flex flex-col items-start md:items-end justify-center">
                <span className="text-[10px] uppercase tracking-widest text-[#64748B]">Total Cost</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-light text-cyan-400 tracking-tight">
                    {formatINR(currentTotalINR)}
                  </span>
                </div>
              </div>
            </div>

            {/* Flight and Hotel Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* FLIGHT DETAILS */}
              <div className="glass-panel rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                  <h3 className="flex items-center gap-2 text-sm uppercase tracking-wider text-cyan-400">
                    <Plane className="h-4 w-4" /> Flight Plan
                  </h3>
                  <span className="text-xs text-[#E5E7EB] font-light">{flight.airline}</span>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-[#64748B] block">DEPARTS ({data.origin.code})</span>
                      <span className="text-sm text-[#E5E7EB]">{flight.departureTime || "08:15 AM"}</span>
                    </div>
                    
                    <div className="flex flex-col items-center flex-1 px-4">
                      <span className="text-[9px] text-[#64748B] flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {Math.floor(flight.duration / 60)}h {flight.duration % 60}m
                      </span>
                      <div className="w-full h-0.5 bg-white/10 my-1 relative">
                        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-cyan-400 rounded-full" />
                      </div>
                      <span className="text-[9px] uppercase text-cyan-400">
                        {flight.stops === 0 ? "Non-stop" : `${flight.stops} Stop${flight.stops > 1 ? "s" : ""}`}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-[#64748B] block">ARRIVES ({data.destination.code})</span>
                      <span className="text-sm text-[#E5E7EB]">{flight.arrivalTime || "03:45 PM"}</span>
                    </div>
                  </div>

                  {flight.layovers.length > 0 && (
                    <div className="rounded-lg bg-black/20 p-2 text-xs text-[#64748B]">
                      <span className="text-[9px] uppercase tracking-wider text-cyan-400/80 mr-1.5">Layovers:</span>
                      {flight.layovers.join(" / ")}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2">
                    <div>
                      <span className="text-[10px] text-[#64748B] block">FLIGHT SHARE</span>
                      <span className="text-xs text-[#E5E7EB]">{formatINR(flightTotalINR)}</span>
                    </div>
                    
                    <a
                      href={flight.bookingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600/20 border border-cyan-500/30 px-4 py-2 text-xs text-cyan-400 hover:bg-cyan-600/30 transition-all"
                    >
                      Book Flight <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* HOTEL DETAILS */}
              <div className="glass-panel rounded-xl overflow-hidden flex flex-col">
                {/* Hotel Image (rounded, shadow, guest rating badge) */}
                <div className="relative h-32 w-full shrink-0 shadow-md">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  
                  {/* Guest rating badge (green rating accent as per UI spec) */}
                  <div className="absolute top-3 right-3 rounded-md bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 text-[10px] font-mono backdrop-blur-sm">
                    ★ {hotel.rating.toFixed(1)} / 10
                  </div>

                  <div className="absolute bottom-3 left-4">
                    <h3 className="text-sm font-light text-[#E5E7EB] truncate max-w-xs">{hotel.name}</h3>
                    <span className="text-[10px] text-[#64748B] flex items-center gap-0.5">
                      <MapPin className="h-3 w-3 text-green-400" /> {data.destination.name}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] uppercase tracking-widest text-[#64748B] block mb-2">Amenities</span>
                    <div className="flex flex-wrap gap-1.5">
                      {hotel.amenities.map((amenity, idx) => (
                        <span
                          key={idx}
                          className="rounded bg-white/5 border border-white/5 px-2 py-0.5 text-[10px] text-[#E5E7EB]"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-end border-t border-white/5 pt-3">
                    <div>
                      <span className="text-[10px] text-[#64748B] block">HOTEL SHARE</span>
                      <span className="text-xs text-[#E5E7EB]">
                        {formatINR(hotelNightlyINR)}/night
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-[#64748B] block">STAY TOTAL</span>
                      <span className="text-sm text-[#E5E7EB] font-light">
                        {formatINR(hotelTotalINR)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>

      {/* MOBILE DRAWER / SELECTOR: Bottom navigation on mobile screens */}
      <footer className="block md:hidden shrink-0 border-t border-white/5 bg-[#0B1120] p-4 z-30">
        <div className="flex justify-between items-center mb-3">
          <button
            onClick={() => setActiveComboIdx((prev) => Math.max(0, prev - 1))}
            disabled={clampedIdx === 0}
            className="p-2 rounded-lg border border-white/5 bg-white/5 text-[#64748B] hover:text-[#E5E7EB] disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <div className="text-center">
            <span className="text-[9px] uppercase tracking-wider text-[#64748B]">
              Combo {clampedIdx + 1} of {combos.length}{budgetINR !== null ? ` (filtered)` : ""}
            </span>
            <div className="text-xs font-light mt-0.5 text-cyan-400">
              {clampedIdx === 0 ? "🏆 Cheapest Option" : `Sorted Rank #${clampedIdx + 1}`}
            </div>
          </div>

          <button
            onClick={() => setActiveComboIdx((prev) => Math.min(combos.length - 1, prev + 1))}
            disabled={clampedIdx === combos.length - 1}
            className="p-2 rounded-lg border border-white/5 bg-white/5 text-[#64748B] hover:text-[#E5E7EB] disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Sticky total summary for mobile */}
        <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex justify-between items-center">
          <div>
            <span className="text-[9px] uppercase tracking-wider text-[#64748B]">Total Cost</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-base font-light text-cyan-400 tracking-tight">
                {formatINR(currentTotalINR)}
              </span>
            </div>
          </div>
          
          <div className="flex flex-col text-right text-[10px] text-[#E5E7EB] font-light space-y-0.5">
            <span>✈️ {flight.airline}</span>
            <span>🏨 {hotel.name.slice(0, 18)}...</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
