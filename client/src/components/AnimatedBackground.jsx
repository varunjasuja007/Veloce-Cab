import { motion } from 'framer-motion';

export default function AnimatedBackground({ mode = 'private' }) {
  const isShared = mode === 'shared';

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07090E]">
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* Primary ambient orb */}
      <motion.div
        animate={{
          background: isShared
            ? 'radial-gradient(circle, rgba(16,185,129,0.22) 0%, rgba(16,185,129,0) 70%)'
            : 'radial-gradient(circle, rgba(212,175,55,0.22) 0%, rgba(212,175,55,0) 70%)',
          x: isShared ? 80 : -40,
          y: isShared ? -30 : 20,
        }}
        transition={{ duration: 1.2, ease: 'easeInOut' }}
        className="absolute -top-40 left-1/4 h-[620px] w-[620px] rounded-full blur-3xl"
      />

      {/* Secondary ambient orb */}
      <motion.div
        animate={{
          background: isShared
            ? 'radial-gradient(circle, rgba(56,189,248,0.14) 0%, rgba(56,189,248,0) 70%)'
            : 'radial-gradient(circle, rgba(245,158,11,0.12) 0%, rgba(245,158,11,0) 70%)',
          scale: isShared ? 1.08 : 0.96,
        }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
        className="absolute -bottom-48 right-1/6 h-[540px] w-[540px] rounded-full blur-3xl"
      />
    </div>
  );
}
