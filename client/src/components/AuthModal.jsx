import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register, loginDemo } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [accountType, setAccountType] = useState('rider');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', driverProfile: { licenseNumber: '', vehicleType: 'Sedan', vehicleModel: '', vehicleNumber: '', vehicleColor: '', city: 'Delhi NCR' } });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ ...form, role: accountType, ...(accountType === 'driver' ? { driverProfile: form.driverProfile } : {}) });
      } else {
        await login(form.email, form.password);
      }
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginDemo();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.94, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="glass-panel relative w-full max-w-md rounded-3xl p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold text-amber-300">
                <Sparkles className="h-3 w-3" />
                Veloce Concierge Access
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold text-white">
                {isRegister ? (accountType === 'driver' ? 'Register as Driver' : 'Create Rider Account') : 'Welcome Back'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Book private executive cabs or split fares in verified ride-sharing pools.
              </p>
            </div>

            {!isRegister && <button
              type="button"
              onClick={handleDemo}
              disabled={submitting}
              className="mb-5 flex w-full items-center justify-between rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-left transition hover:bg-emerald-500/20"
            >
              <div>
                <p className="text-xs font-bold text-emerald-300">1-Click Demo Rider (Aria Chen)</p>
                <p className="text-[11px] text-slate-400">Instant JWT session with preloaded history</p>
              </div>
              <ArrowRight className="h-4 w-4 text-emerald-300" />
            </button>}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {isRegister && (
                <>
                  <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-black/30 p-1">
                    <button type="button" onClick={() => setAccountType('rider')} className={`rounded-lg py-2 text-xs font-bold ${accountType === 'rider' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'}`}>Rider account</button>
                    <button type="button" onClick={() => setAccountType('driver')} className={`rounded-lg py-2 text-xs font-bold ${accountType === 'driver' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'}`}>Driver account</button>
                  </div>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder="Phone number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60"
                    />
                  </div>
                  {accountType === 'driver' && (
                    <div className="space-y-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.04] p-3">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Driver & vehicle details</p>
                      <input required placeholder="Driving licence number" value={form.driverProfile.licenseNumber} onChange={(e) => setForm({ ...form, driverProfile: { ...form.driverProfile, licenseNumber: e.target.value } })} className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60" />
                      <input required placeholder="Vehicle name / model (e.g. Swift Dzire)" value={form.driverProfile.vehicleModel} onChange={(e) => setForm({ ...form, driverProfile: { ...form.driverProfile, vehicleModel: e.target.value } })} className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60" />
                      <div className="grid grid-cols-2 gap-2">
                        <input required placeholder="Vehicle number" value={form.driverProfile.vehicleNumber} onChange={(e) => setForm({ ...form, driverProfile: { ...form.driverProfile, vehicleNumber: e.target.value.toUpperCase() } })} className="min-w-0 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60" />
                        <input required placeholder="Vehicle colour" value={form.driverProfile.vehicleColor} onChange={(e) => setForm({ ...form, driverProfile: { ...form.driverProfile, vehicleColor: e.target.value } })} className="min-w-0 rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select value={form.driverProfile.vehicleType} onChange={(e) => setForm({ ...form, driverProfile: { ...form.driverProfile, vehicleType: e.target.value } })} className="rounded-xl border border-white/10 bg-[#101522] px-3 py-2.5 text-sm text-white"><option>Sedan</option><option>Hatchback</option><option>SUV</option><option>MPV</option></select>
                        </div>
                      <input required placeholder="Operating city (e.g. Delhi NCR)" value={form.driverProfile.city} onChange={(e) => setForm({ ...form, driverProfile: { ...form.driverProfile, city: e.target.value } })} className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60" />
                      <p className="text-[10px] leading-relaxed text-slate-400">Driver profiles are marked unverified until documents are checked by an administrator.</p>
                    </div>
                  )}
                </>
              )}

              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 chars)"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/60"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? 'Creating account...' : isRegister ? (accountType === 'driver' ? 'Register Driver & Vehicle' : 'Create Rider Account') : 'Sign In'}
              </button>
            </form>

            <p className="mt-4 text-center text-xs text-slate-400">
              {isRegister ? 'Already have a Veloce pass?' : 'New to Veloce?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError('');
                }}
                className="font-semibold text-amber-300 hover:underline"
              >
                {isRegister ? 'Sign in' : 'Create one'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
