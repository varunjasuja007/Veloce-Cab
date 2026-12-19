import { motion } from 'framer-motion';
import { CarFront, Sparkles, Users, Clock, LogOut, UserCheck, BriefcaseBusiness } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const TABS = [
  { id: 'book', label: 'Book & Share', icon: CarFront },
  { id: 'pools', label: 'Live Pools', icon: Users },
  { id: 'history', label: 'My Rides', icon: Clock },
  { id: 'drivers', label: 'Drivers', icon: BriefcaseBusiness },
];

export default function Navbar({ activeTab, setActiveTab, openPoolCount, onOpenAuth }) {
  const { user, logout, loginDemo } = useAuth();

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-3 z-40 mx-auto max-w-7xl px-4 sm:px-6"
    >
      <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setActiveTab('book')}
          className="group flex items-center gap-3 text-left"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-700 text-slate-950 shadow-lg shadow-amber-500/20 transition-transform duration-300 group-hover:scale-105">
            <CarFront className="h-5 w-5 stroke-[2.2]" />
            <span className="absolute -right-1 -top-1 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#07090E]" />
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-wider text-white">
                VELOCE
              </span>
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                Prime
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Private Cabs & Smart Ride Sharing</p>
          </div>
        </button>

        {/* Center Navigation Pills */}
        <nav className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/35 p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  isActive ? 'text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navActivePill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 shadow-md"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'pools' && openPoolCount > 0 && (
                    <span
                      className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-slate-950/20 text-slate-950'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {openPoolCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right User / Auth Action */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 sm:flex">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-xs text-slate-300">
                  Saved{' '}
                  <span className="font-mono-tech font-semibold text-emerald-300">
                    ₹${Number(user.totalSaved || 0).toFixed(2)}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400/30 to-emerald-400/20 text-xs font-bold text-amber-200">
                  {user.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="hidden text-left md:block">
                  <p className="text-xs font-semibold leading-tight text-white">{user.name}</p>
                  <p className="text-[10px] text-slate-400">★ {Number(user.rating || 4.95).toFixed(2)}</p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  className="ml-1 rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loginDemo}
                className="hidden items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 sm:flex"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Instant Demo
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-xl bg-gradient-to-r from-amber-400 to-amber-300 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.header>
  );
}
