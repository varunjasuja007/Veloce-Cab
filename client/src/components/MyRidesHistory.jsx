import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, CarFront, Leaf, Star, Users, XCircle, Share2, Share } from 'lucide-react';

export default function MyRidesHistory({ bookings, user, onRateBooking, onCancelBooking, onOpenAuth, onToggleShare }) {
  const [filter, setFilter] = useState('all');

  if (!user) {
    return (
      <div className="glass-panel rounded-3xl p-10 text-center">
        <Award className="mx-auto h-12 w-12 text-amber-400" />
        <h3 className="font-display mt-4 text-xl font-bold text-white">
          Sign in to View Your Ride Pass & Savings
        </h3>
        <p className="mx-auto mt-2 max-w-md text-xs text-slate-400">
          Track solo cab receipts, shared pool savings, and manage active bookings in real time.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg"
        >
          Sign In or Try 1-Click Demo
        </button>
      </div>
    );
  }

  const isSharedBooking = (booking) => booking.mode === 'shared' || Boolean(booking.ride?.shareEnabled) || (booking.ride?.coRiders?.length || 0) > 1;
  const filtered = bookings.filter((booking) => (filter === 'all' ? true : filter === 'shared' ? isSharedBooking(booking) : !isSharedBooking(booking)));
  const totalSaved = bookings.reduce((sum, b) => sum + (b.savingsAmount || 0), 0);
  const sharedTripsCount = bookings.filter((booking) => isSharedBooking(booking) && booking.status !== 'cancelled').length;
  const co2SavedKg = (sharedTripsCount * 2.8).toFixed(1);

  return (
    <div className="space-y-5">
      {/* Analytics Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Rides</span>
            <CarFront className="h-4 w-4 text-amber-300" />
          </div>
          <p className="font-mono-tech mt-2 text-2xl font-bold text-white">{bookings.length}</p>
        </div>

        <div className="glass-panel rounded-2xl border-emerald-400/25 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Saved via Cab Sharing</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="font-mono-tech mt-2 text-2xl font-bold text-emerald-300">
            ₹${totalSaved.toFixed(2)}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>CO2 Offset (Shared)</span>
            <Leaf className="h-4 w-4 text-teal-400" />
          </div>
          <p className="font-mono-tech mt-2 text-2xl font-bold text-teal-300">{co2SavedKg} kg</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-white">Trip Ledger</h3>
        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
          {[
            { id: 'all', label: 'All Trips' },
            { id: 'private', label: 'Solo Cabs' },
            { id: 'shared', label: 'Shared Cabs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab.id ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-slate-400">
          No trips recorded under this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking, idx) => {
            const isShared = isSharedBooking(booking);
            return (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech text-xs font-bold text-slate-300">
                      {booking.bookingRef}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isShared
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {isShared ? 'Shared Cab' : 'Private Cab'}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        booking.status === 'cancelled'
                          ? 'bg-rose-500/20 text-rose-300'
                          : booking.status === 'completed'
                          ? 'bg-sky-500/20 text-sky-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-white">
                    {booking.pickupName} → {booking.dropoffName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {booking.ride?.vehicleName || 'Veloce Vehicle'} · {booking.paymentMethod} ·{' '}
                    {new Date(booking.createdAt).toLocaleString()}
                  </p>
                  {booking.status === 'active' && booking.ride?.createdBy?.toString?.() === user._id?.toString?.() && (
                    <button
                      type="button"
                      onClick={() => onToggleShare(booking.ride._id, !booking.ride.shareEnabled)}
                      className={`mt-2 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${booking.ride.shareEnabled ? 'border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20' : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'}`}
                    >
                      {booking.ride.shareEnabled ? <Share className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                      {booking.ride.shareEnabled ? 'Stop sharing this cab' : 'Share this cab'}
                    </button>
                  )}
                  {booking.ride?.shareEnabled && booking.ride?.createdBy?.toString?.() === user._id?.toString?.() && (
                    <p className="mt-1 text-[10px] text-emerald-300">Other riders can now request to join. You approve every request.</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="font-mono-tech text-lg font-bold text-white">
                      ₹{Number(booking.finalFare).toFixed(2)}
                    </p>
                    {booking.savingsAmount > 0 && (
                      <p className="text-[11px] font-semibold text-emerald-300">
                        Saved ₹{Number(booking.savingsAmount).toFixed(2)}
                      </p>
                    )}
                  </div>

                  {booking.status === 'completed' && (
                    <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 px-2.5 py-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => onRateBooking(booking._id, star)}
                          className="transition hover:scale-110"
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              (booking.riderRating || 0) >= star
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  {booking.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(booking._id)}
                      className="flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
