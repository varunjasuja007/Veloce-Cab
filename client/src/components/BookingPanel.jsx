import { motion } from 'framer-motion';
import { ArrowUpDown, CarFront, CreditCard, MapPin, Sparkles, Users, VolumeX, ArrowRight } from 'lucide-react';
import FleetSelector from './FleetSelector.jsx';
import { PAYMENT_METHODS } from '../data/locations.js';

export default function BookingPanel({
  hubs,
  pickupId,
  setPickupId,
  dropoffId,
  setDropoffId,
  quietRide,
  setQuietRide,
  paymentMethod,
  setPaymentMethod,
  quotes,
  selectedTierId,
  setSelectedTierId,
  onBook,
  onExplorePools,
  matchingPoolsCount,
  bookingLoading,
}) {
  const activeTier = quotes.find((quote) => quote.tierId === selectedTierId) || quotes[0];
  const activeQuote = activeTier?.privateQuote;

  const swapHubs = () => {
    const previousPickup = pickupId;
    setPickupId(dropoffId);
    setDropoffId(previousPickup);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-panel rounded-3xl p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
          <CarFront className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-lg font-bold text-white">Book your cab</h2>
          <p className="text-xs text-slate-400">Book first. You can share the same cab afterwards.</p>
        </div>
      </div>

      <div className="relative mb-5 space-y-3">
        <div className="relative">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">Pickup Location</label>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-emerald-400" />
            <select value={pickupId} onChange={(event) => setPickupId(event.target.value)} className="w-full appearance-none rounded-2xl border border-white/10 bg-black/50 py-3 pl-10 pr-4 text-sm font-medium text-white outline-none transition focus:border-amber-400/60">
              {hubs.map((hub) => <option key={hub.id} value={hub.id} disabled={hub.id === dropoffId} className="bg-[#0B0E16]">{hub.name} ({hub.zone})</option>)}
            </select>
          </div>
        </div>

        <button type="button" onClick={swapHubs} title="Swap pickup and destination" className="absolute right-4 top-[52%] z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl border border-white/15 bg-[#121724] text-slate-300 shadow-md transition hover:scale-105 hover:border-amber-400/50 hover:text-white">
          <ArrowUpDown className="h-3.5 w-3.5" />
        </button>

        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">Destination</label>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-sky-400" />
            <select value={dropoffId} onChange={(event) => setDropoffId(event.target.value)} className="w-full appearance-none rounded-2xl border border-white/10 bg-black/50 py-3 pl-10 pr-4 text-sm font-medium text-white outline-none transition focus:border-sky-400/60">
              {hubs.map((hub) => <option key={hub.id} value={hub.id} disabled={hub.id === pickupId} className="bg-[#0B0E16]">{hub.name} ({hub.zone})</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="glass-subtle rounded-2xl p-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Payment Method</span>
          <div className="relative mt-1.5 flex items-center">
            <CreditCard className="mr-2 h-4 w-4 text-amber-300" />
            <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="w-full bg-transparent text-xs font-semibold text-white outline-none">
              {PAYMENT_METHODS.map((method) => <option key={method} value={method} className="bg-[#0B0E16]">{method}</option>)}
            </select>
          </div>
        </div>

        <button type="button" onClick={() => setQuietRide(!quietRide)} className={`flex items-center justify-between rounded-2xl border p-3 text-left transition ${quietRide ? 'border-amber-400/40 bg-amber-400/10 text-amber-100' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]'}`}>
          <div><p className="text-xs font-semibold">Quiet Cabin</p><p className="text-[10px] text-slate-400">Minimal conversation</p></div>
          <VolumeX className={`h-4 w-4 ${quietRide ? 'text-amber-300' : 'text-slate-500'}`} />
        </button>
      </div>

      <div className="mb-5">
        <FleetSelector quotes={quotes} selectedTierId={selectedTierId} onSelectTier={setSelectedTierId} />
      </div>

      {activeQuote && (
        <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-400">Estimated Cab Fare</p>
              <span className="font-mono-tech mt-0.5 inline-block text-2xl font-bold text-amber-300">₹{activeQuote.totalPayable.toFixed(2)}</span>
            </div>
            {matchingPoolsCount > 0 && (
              <button type="button" onClick={onExplorePools} className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25">
                <Users className="mr-1 inline h-3.5 w-3.5" />{matchingPoolsCount} Shared Cab{matchingPoolsCount > 1 ? 's' : ''}
              </button>
            )}
          </div>
          <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.985 }} type="button" disabled={bookingLoading} onClick={onBook} className="gold-glow mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 py-3.5 text-sm font-bold text-slate-950 shadow-xl transition disabled:opacity-60">
            <Sparkles className="h-4 w-4" />
            <span>{bookingLoading ? 'Booking your cab...' : `Confirm Cab · ₹${activeQuote.totalPayable.toFixed(2)}`}</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      )}
    </motion.div>
  );
}
