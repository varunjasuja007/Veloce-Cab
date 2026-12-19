import { BellRing, Check, X, Clock3, Route } from 'lucide-react';

export default function RideShareNotifications({ incoming = [], outgoing = [], onRespond, respondingId }) {
  if (!incoming.length && !outgoing.length) return null;

  return (
    <section className="glass-panel mb-5 rounded-3xl border border-emerald-400/20 p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <BellRing className="h-4 w-4 text-emerald-300" />
        <h3 className="text-sm font-bold text-white">Ride sharing notifications</h3>
        {incoming.length > 0 && <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">{incoming.length} pending</span>}
      </div>

      {incoming.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Requests for your cab</p>
          {incoming.map((item) => (
            <div key={item.requestId} className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-black/30 p-3 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{item.requesterName} wants to share your cab</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400"><Route className="h-3 w-3" />{item.pickup} → {item.dropoff}</p>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-500"><Clock3 className="h-3 w-3" />Requested {new Date(item.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" disabled={respondingId === item.requestId} onClick={() => onRespond(item, 'accepted')} className="flex items-center gap-1 rounded-xl bg-emerald-400 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"><Check className="h-3.5 w-3.5" />Confirm</button>
                <button type="button" disabled={respondingId === item.requestId} onClick={() => onRespond(item, 'rejected')} className="flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 disabled:opacity-50"><X className="h-3.5 w-3.5" />Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {outgoing.length > 0 && (
        <div className={`${incoming.length ? 'mt-4 border-t border-white/10 pt-4' : ''} space-y-2`}>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Your sharing requests</p>
          {outgoing.slice(0, 4).map((item) => (
            <div key={item.requestId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-3 py-2">
              <div><p className="text-xs font-semibold text-white">{item.pickup} → {item.dropoff}</p><p className="text-[10px] text-slate-400">Cab owner: {item.hostName}</p></div>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${item.status === 'accepted' ? 'bg-emerald-500/15 text-emerald-300' : ['rejected', 'cancelled'].includes(item.status) ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'}`}>{item.status === 'accepted' ? 'Confirmed' : item.status === 'rejected' ? 'Rejected' : item.status === 'cancelled' ? 'Cancelled' : 'Waiting for confirmation'}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
