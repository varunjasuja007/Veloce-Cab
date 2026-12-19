import { motion } from 'framer-motion';
import { CarFront, Zap, Check } from 'lucide-react';

export default function FleetSelector({ quotes, selectedTierId, onSelectTier }) {

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
          Select Cabin Class
        </span>
        <span className="text-[11px] text-slate-400">
          Full cab rate
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {quotes.map((tier, idx) => {
          const selected = tier.tierId === selectedTierId;
          const activeQuote = tier.privateQuote;
          return (
            <motion.button
              key={tier.tierId}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelectTier(tier.tierId)}
              className={`group relative flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                selected
                  ? 'border-amber-400/70 bg-amber-500/12 shadow-[0_0_24px_-6px_rgba(245,158,11,0.45)]'
                  : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{tier.name}</span>
                    {selected && (
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-slate-950 ${
                          'bg-amber-400'
                        }`}
                      >
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">{tier.tagline}</p>
                </div>

                <div className="text-right">
                  <p
                    className={`font-mono-tech text-base font-bold ${
                      'text-amber-300'
                    }`}
                  >
                    ₹{activeQuote.totalPayable.toFixed(2)}
                  </p>

                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Zap className="h-3 w-3 text-amber-300" />
                  {tier.etaMinutes} min away
                </span>
                <span className="flex items-center gap-1">
                  <CarFront className="h-3 w-3 text-sky-300" />
                  {tier.category || 'Cab'}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
