import { motion } from 'framer-motion';
import { Clock, ShieldCheck, Users, ArrowRight, CarFront, MapPin } from 'lucide-react';

export default function SharedRidesPool({ pools, onRequestShare, requestingId, pickupId, dropoffId }) {
  const formatDeparture = (isoDate) => {
    const minutes = Math.max(1, Math.round((new Date(isoDate).getTime() - Date.now()) / 60000));
    return minutes <= 1 ? 'Departing now' : `Departs in ${minutes} min`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-white sm:text-xl">Cabs Available to Share</h3>
          <p className="text-xs text-slate-400">Request to join someone's already-booked cab. The cab owner must confirm first.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />{pools.length} Available Cab{pools.length === 1 ? '' : 's'}
        </div>
      </div>

      {pools.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 text-center">
          <CarFront className="mx-auto h-10 w-10 text-emerald-400/60" />
          <p className="mt-3 text-sm font-semibold text-white">No cabs are being shared right now</p>
          <p className="mt-1 text-xs text-slate-400">Book your cab, then open My Rides and tap “Share this cab” to let others request it.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pools.map((ride, index) => {
            const exactRoute = ride.pickup.hubId === pickupId && ride.dropoff.hubId === dropoffId;
            const isOwnRide = Boolean(ride.isOwnRide);
            const alreadyRequested = ['pending', 'accepted'].includes(ride.myRequestStatus);
            return (
              <motion.article key={ride._id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} whileHover={{ y: -3 }} className={`glass-panel relative overflow-hidden rounded-3xl border p-5 ${exactRoute ? 'border-emerald-400/50 shadow-[0_0_32px_-12px_rgba(16,185,129,0.5)]' : 'border-white/10'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-emerald-300">{exactRoute ? 'Exact Route' : `${ride.routeMatch || 85}% Route Match`}</span>
                    <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">{ride.vehicleName}</span>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-semibold text-amber-300"><Clock className="h-3.5 w-3.5" />{formatDeparture(ride.departureTime)}</span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 text-emerald-400" /><div><p className="text-[10px] uppercase tracking-wider text-slate-400">Pickup</p><p className="text-sm font-semibold text-white">{ride.pickup.name}</p></div></div>
                  <div className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 text-sky-400" /><div><p className="text-[10px] uppercase tracking-wider text-slate-400">Destination</p><p className="text-sm font-semibold text-white">{ride.dropoff.name}</p></div></div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/35 p-3">
                  <div className="flex items-center gap-2"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-xs font-bold text-slate-950">{(ride.hostName || 'VR').split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div><div><p className="text-xs font-semibold text-white">Cab booked by {ride.hostName}</p><p className="text-[10px] text-slate-400">{ride.driver?.carModel} · ★ {ride.driver?.rating || '4.9'}</p></div></div>
                  <div className="text-right"><p className="text-[10px] text-slate-400">Estimated fare per rider</p><p className="font-mono-tech text-lg font-bold text-emerald-300">₹{Number(ride.estimatedSharedFare || ride.baseSoloFare / 2).toFixed(0)}</p></div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400"><span className="flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1"><ShieldCheck className="h-3 w-3 text-emerald-400" />Owner approval required</span><span className="rounded-lg bg-white/5 px-2 py-1">{1 + (ride.acceptedRiders || 0)} rider(s) confirmed</span></div>

                <button type="button" disabled={isOwnRide || alreadyRequested || requestingId === ride._id} onClick={() => onRequestShare(ride._id)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50">
                  <Users className="h-4 w-4" />
                  {isOwnRide ? 'Your shared cab' : ride.myRequestStatus === 'accepted' ? 'Already confirmed' : alreadyRequested ? 'Request pending' : requestingId === ride._id ? 'Sending request...' : 'Request to Share This Cab'}
                  {!isOwnRide && !alreadyRequested && <ArrowRight className="h-4 w-4" />}
                </button>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
