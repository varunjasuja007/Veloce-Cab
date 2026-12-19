import { useEffect, useState } from 'react';
import { CarFront, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api/client.js';

export default function DriverDirectory() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    apiRequest('/auth/drivers')
      .then((data) => setDrivers(data.drivers || []))
      .catch((err) => setError(err.message || 'Could not load registered cabs.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">Veloce driver network</p>
          <h2 className="font-display mt-2 text-2xl font-bold text-white">Registered Cabs</h2>
          <p className="mt-1 text-sm text-slate-400">Vehicles added by drivers through the separate driver registration form.</p>
        </div>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">{drivers.length} listed</span>
      </div>
      {loading ? <p className="text-sm text-slate-400">Loading registered vehicles…</p> : error ? <p className="text-sm text-rose-300">{error}</p> : drivers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center">
          <CarFront className="mx-auto mb-3 h-8 w-8 text-slate-500" />
          <p className="font-semibold text-white">No driver vehicles listed yet</p>
          <p className="mt-1 text-xs text-slate-400">Create a Driver account from Sign In → Create one → Driver account.</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {drivers.map((driver) => (
            <article key={driver._id} className="rounded-2xl border border-white/10 bg-black/25 p-4">
              <div className="flex items-start justify-between gap-3">
                <div><h3 className="font-semibold text-white">{driver.driverProfile?.vehicleModel}</h3><p className="mt-1 text-xs text-slate-400">{driver.name} · {driver.driverProfile?.vehicleColor}</p></div>
                <span className="rounded-full bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-300">{driver.driverProfile?.vehicleType}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-300">
                <span className="flex items-center gap-1.5"><CarFront className="h-3.5 w-3.5 text-amber-300" />{driver.driverProfile?.vehicleNumber}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-amber-300" />{driver.driverProfile?.city}</span>
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-amber-300" />{driver.phone || 'Not provided'}</span>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400"><ShieldCheck className="h-3.5 w-3.5" />{driver.driverProfile?.isVerified ? 'Verified driver' : 'Verification pending'}</div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
