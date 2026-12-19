import { motion } from 'framer-motion';
import {
  CheckCircle2,
  KeyRound,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
  FastForward,
  Share2,
  Share,
} from 'lucide-react';

const STAGES = [
  { key: 'open', label: 'Booking Confirmed' },
  { key: 'driver_assigned', label: 'Chauffeur Assigned' },
  { key: 'en_route', label: 'En Route' },
  { key: 'arrived', label: 'Arrived' },
  { key: 'in_progress', label: 'On Trip' },
  { key: 'completed', label: 'Completed' },
];

export default function ActiveRideTracker({ booking, user, onAdvanceStage, onCancelBooking, onToggleShare, advancing }) {
  if (!booking || !booking.ride) return null;

  const { ride } = booking;
  const isShared = booking.mode === 'shared' || ride.shareEnabled || (ride.coRiders?.length || 0) > 1;
  const currentIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.key === ride.status)
  );
  const progressPct = Math.round(((currentIdx + 1) / STAGES.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-panel overflow-hidden rounded-3xl border p-5 sm:p-6 ${
        isShared ? 'border-emerald-400/40' : 'border-amber-400/40'
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
              isShared ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            {isShared ? <Users className="h-5 w-5" /> : <Navigation className="h-5 w-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-tech text-xs font-bold tracking-wider text-slate-300">
                {booking.bookingRef}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  isShared
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {ride.shareEnabled && booking.mode === 'private' ? 'Available to Share' : isShared ? 'Shared Cab' : 'Private Cab'}
              </span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              {ride.status === 'completed'
                ? 'Trip Completed — Thank You for Riding Veloce'
                : `${ride.driver.carModel} · ${ride.plateNumber}`}
            </h3>
          </div>
        </div>

        {/* OTP Pill */}
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/50 px-3.5 py-2">
          <KeyRound className="h-4 w-4 text-amber-300" />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Boarding PIN</p>
            <p className="font-mono-tech text-sm font-bold tracking-widest text-white">
              {ride.otpPin}
            </p>
          </div>
        </div>
      </div>

      {booking.status === 'active' && ride.createdBy?.toString?.() === user?._id?.toString?.() && (
        <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-3">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold text-white">Want to split this cab fare?</p>
              <p className="text-[10px] text-slate-400">Make this same cab visible so other riders can request to join. You decide who gets confirmed.</p>
            </div>
            <button type="button" onClick={() => onToggleShare(ride._id, !ride.shareEnabled)} className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${ride.shareEnabled ? 'border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20' : 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'}`}>
              {ride.shareEnabled ? <Share className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              {ride.shareEnabled ? 'Stop sharing' : 'Share this cab'}
            </button>
          </div>
        </div>
      )}

      {/* Animated Stage Progress Bar */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300">
            Status:{' '}
            <span className={isShared ? 'text-emerald-300' : 'text-amber-300'}>
              {STAGES[currentIdx]?.label}
            </span>
          </span>
          <span className="font-mono-tech text-slate-400">{progressPct}%</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            className={`h-full rounded-full ${
              isShared
                ? 'bg-gradient-to-r from-emerald-400 to-teal-300'
                : 'bg-gradient-to-r from-amber-400 to-yellow-300'
            }`}
          />
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {STAGES.map((stage, idx) => {
            const done = idx <= currentIdx;
            return (
              <div
                key={stage.key}
                className={`flex items-center gap-1 text-[10px] font-medium ${
                  done ? 'text-white' : 'text-slate-500'
                }`}
              >
                <CheckCircle2
                  className={`h-3 w-3 shrink-0 ${
                    done
                      ? isShared
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                      : 'text-slate-600'
                  }`}
                />
                <span className="truncate">{stage.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Driver & Co-Riders Grid */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Driver Card */}
        <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 font-bold text-slate-950">
                {ride.driver.avatarInitials}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{ride.driver.name}</p>
                <p className="text-xs text-slate-400">
                  ★ {ride.driver.rating} · {ride.driver.trips.toLocaleString()} trips
                </p>
              </div>
            </div>
            <span className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300">
              <Phone className="h-3.5 w-3.5 text-emerald-400" />
              Chauffeur
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-300">
            <span>
              Fare Paid:{' '}
              <strong className="font-mono-tech text-white">
                ₹{Number(booking.finalFare).toFixed(2)}
              </strong>
            </span>
            {booking.savingsAmount > 0 && (
              <span className="flex items-center gap-1 font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Saved ₹{Number(booking.savingsAmount).toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {/* Co-Riders / Cabin Details */}
        <div className="rounded-2xl border border-white/10 bg-black/40 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {isShared ? 'Ride Participants' : 'Exclusive Cabin'}
            </p>
            <span className="flex items-center gap-1 text-[11px] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Insured Trip
            </span>
          </div>

          {isShared ? (
            <div className="mt-2.5 space-y-2">
              {ride.coRiders.map((cr, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-300">
                      {cr.initials}
                    </span>
                    <span className="font-medium text-white">{cr.name}</span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">
                      {cr.badge}
                    </span>
                  </div>
                  <span className="font-mono-tech text-[11px] text-slate-400">
                    {cr.userId?.toString?.() === ride.createdBy?.toString?.() ? 'Host' : 'Rider'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-300">
              Private {ride.vehicleName} reserved exclusively for you from{' '}
              <span className="font-semibold text-white">{ride.pickup.name}</span> to{' '}
              <span className="font-semibold text-white">{ride.dropoff.name}</span>.
            </p>
          )}
        </div>
      </div>

      {/* Live Demo Controls */}
      {ride.status !== 'completed' && booking.status !== 'cancelled' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => onCancelBooking(booking._id)}
            className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel Booking
          </button>

          <button
            type="button"
            disabled={advancing}
            onClick={() => onAdvanceStage(ride._id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-50 ${
              isShared ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          >
            <FastForward className="h-3.5 w-3.5" />
            {advancing ? 'Updating...' : 'Simulate Next Trip Stage'}
          </button>
        </div>
      )}
    </motion.div>
  );
}
