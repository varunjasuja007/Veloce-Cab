import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Compass, Navigation, ShieldCheck, Users } from 'lucide-react';

export default function InteractiveRouteMap({
  hubs,
  pickupId,
  dropoffId,
  mode,
  distanceKm,
  durationMin,
  activeRide,
  onSelectHub,
}) {
  const isShared = mode === 'shared';
  const pickup = useMemo(() => hubs.find((h) => h.id === pickupId) || hubs[0], [hubs, pickupId]);
  const dropoff = useMemo(() => hubs.find((h) => h.id === dropoffId) || hubs[1], [hubs, dropoffId]);

  // Compute smooth quadratic Bezier control point for elevated arc
  const pathData = useMemo(() => {
    if (!pickup || !dropoff) return '';
    const x1 = pickup.coords.x;
    const y1 = pickup.coords.y;
    const x2 = dropoff.coords.x;
    const y2 = dropoff.coords.y;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    // Curve offset perpendicular to route
    const cx = mx - dy * 0.22;
    const cy = my + dx * 0.18 - 6;
    return `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  }, [pickup, dropoff]);

  const progressRatio = useMemo(() => {
    if (!activeRide) return 0.5;
    const map = {
      open: 0.12,
      driver_assigned: 0.24,
      en_route: 0.48,
      arrived: 0.65,
      in_progress: 0.82,
      completed: 1,
    };
    return map[activeRide.status] ?? 0.3;
  }, [activeRide]);

  // Compute point along quadratic Bezier for animated cab marker
  const cabPoint = useMemo(() => {
    if (!pickup || !dropoff) return { x: 50, y: 50 };
    const t = activeRide ? progressRatio : 0.52;
    const x1 = pickup.coords.x;
    const y1 = pickup.coords.y;
    const x2 = dropoff.coords.x;
    const y2 = dropoff.coords.y;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const cx = mx - (y2 - y1) * 0.22;
    const cy = my + (x2 - x1) * 0.18 - 6;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    return { x, y };
  }, [pickup, dropoff, activeRide, progressRatio]);

  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl p-4 sm:p-5">
      {/* Top Map Telemetry Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-2.5 w-2.5 rounded-full ${
              isShared ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-amber-400 shadow-[0_0_12px_#fbbf24]'
            }`}
          />
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">
            Live Telemetry Grid
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="glass-subtle flex items-center gap-1.5 rounded-full px-3 py-1 text-xs">
            <Navigation className="h-3.5 w-3.5 text-amber-300" />
            <span className="font-mono-tech font-semibold text-white">{distanceKm} km</span>
          </div>
          <div className="glass-subtle flex items-center gap-1.5 rounded-full px-3 py-1 text-xs">
            <Compass className="h-3.5 w-3.5 text-sky-300" />
            <span className="font-mono-tech font-semibold text-white">{durationMin} min</span>
          </div>
          <div
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              isShared
                ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/30 bg-amber-500/15 text-amber-300'
            }`}
          >
            {isShared ? <Users className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
            <span>{isShared ? 'Pool Route Active' : 'Dedicated Express'}</span>
          </div>
        </div>
      </div>

      {/* Interactive SVG City Map */}
      <div className="relative h-[290px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080C14] sm:h-[330px]">
        {/* City topographic & avenue grid */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
          <defs>
            <linearGradient id="routeGradPrivate" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="routeGradShared" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <filter id="glowLine">
              <feGaussianBlur stdDeviation="0.9" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle City Blocks & Avenues */}
          <g stroke="rgba(255,255,255,0.045)" strokeWidth="0.25" fill="none">
            {[15, 30, 45, 60, 75, 90].map((v) => (
              <line key={`v-${v}`} x1={v} y1="0" x2={v} y2="100" />
            ))}
            {[18, 36, 54, 72, 90].map((h) => (
              <line key={`h-${h}`} x1="0" y1={h} x2="100" y2={h} />
            ))}
            <circle cx="46" cy="46" r="18" strokeDasharray="1.5 1.5" />
            <circle cx="46" cy="46" r="34" strokeDasharray="1 2" />
          </g>

          {/* Secondary shared pool network lines when in Shared mode */}
          {isShared &&
            hubs.slice(0, 4).map((hub) => (
              <line
                key={`net-${hub.id}`}
                x1={hub.coords.x}
                y1={hub.coords.y}
                x2={pickup.coords.x}
                y2={pickup.coords.y}
                stroke="rgba(16, 185, 129, 0.14)"
                strokeWidth="0.35"
                strokeDasharray="1 1.5"
              />
            ))}

          {/* Route Halo */}
          <motion.path
            key={`halo-${pathData}`}
            d={pathData}
            fill="none"
            stroke={isShared ? 'rgba(16,185,129,0.22)' : 'rgba(245,158,11,0.22)'}
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
          />

          {/* Main Animated Route */}
          <motion.path
            key={`route-${pathData}-${mode}`}
            d={pathData}
            fill="none"
            stroke={isShared ? 'url(#routeGradShared)' : 'url(#routeGradPrivate)'}
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeDasharray="2.5 1.8"
            filter="url(#glowLine)"
            className="animate-dash-flow"
            initial={{ pathLength: 0, opacity: 0.3 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
          />

          {/* All Hub Nodes */}
          {hubs.map((hub) => {
            const isPickup = hub.id === pickup?.id;
            const isDrop = hub.id === dropoff?.id;
            return (
              <g
                key={hub.id}
                onClick={() => onSelectHub?.(hub.id)}
                className="cursor-pointer"
              >
                {(isPickup || isDrop) && (
                  <motion.circle
                    cx={hub.coords.x}
                    cy={hub.coords.y}
                    r="3.2"
                    fill={
                      isPickup
                        ? isShared
                          ? 'rgba(52, 211, 153, 0.25)'
                          : 'rgba(251, 191, 36, 0.25)'
                        : 'rgba(56, 189, 248, 0.25)'
                    }
                    animate={{ r: [2.2, 4.4, 2.2], opacity: [0.8, 0.15, 0.8] }}
                    transition={{ duration: 2.2, repeat: Infinity }}
                  />
                )}
                <circle
                  cx={hub.coords.x}
                  cy={hub.coords.y}
                  r={isPickup || isDrop ? 1.55 : 0.9}
                  fill={
                    isPickup
                      ? isShared
                        ? '#34D399'
                        : '#FBBF24'
                      : isDrop
                      ? '#38BDF8'
                      : 'rgba(148,163,184,0.5)'
                  }
                  stroke="#07090E"
                  strokeWidth="0.4"
                />
              </g>
            );
          })}

          {/* Gliding Cab Marker */}
          <motion.g
            animate={{ x: cabPoint.x, y: cabPoint.y }}
            transition={{ type: 'spring', stiffness: 70, damping: 16 }}
          >
            <circle
              r="2.6"
              fill={isShared ? 'rgba(16,185,129,0.28)' : 'rgba(251,191,36,0.28)'}
            />
            <circle
              r="1.35"
              fill="#FFFFFF"
              stroke={isShared ? '#10B981' : '#F59E0B'}
              strokeWidth="0.55"
            />
          </motion.g>
        </svg>

        {/* Interactive Hub Labels Overlay */}
        {hubs.map((hub) => {
          const isPickup = hub.id === pickup?.id;
          const isDrop = hub.id === dropoff?.id;
          return (
            <button
              key={`lbl-${hub.id}`}
              type="button"
              onClick={() => onSelectHub?.(hub.id)}
              style={{ left: `${hub.coords.x}%`, top: `${hub.coords.y}%` }}
              className={`absolute -translate-x-1/2 translate-y-2 rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-all ${
                isPickup
                  ? isShared
                    ? 'z-20 border border-emerald-400/50 bg-emerald-950/90 text-emerald-200 shadow-lg'
                    : 'z-20 border border-amber-400/50 bg-amber-950/90 text-amber-200 shadow-lg'
                  : isDrop
                  ? 'z-20 border border-sky-400/50 bg-sky-950/90 text-sky-200 shadow-lg'
                  : 'z-10 bg-slate-950/75 text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              {isPickup ? 'PICKUP · ' : isDrop ? 'DROP · ' : ''}
              {hub.name.split(' ').slice(0, 2).join(' ')}
            </button>
          );
        })}

        {/* Floating Legend Footer */}
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="rounded-xl border border-white/10 bg-[#07090E]/85 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md">
            <span className="text-slate-400">Click any map hub</span> to swap destination
          </div>
          {isShared && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-xl border border-emerald-400/30 bg-emerald-950/80 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-md"
            >
              Smart Pool Corridor · Save up to 56%
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
