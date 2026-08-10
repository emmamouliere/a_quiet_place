import { motion, AnimatePresence } from 'framer-motion';
import type { Badge } from '../lib/badges';

export function BadgeToast({ badge, onDismiss }: { badge: Badge | null; onDismiss: () => void }) {
  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          className="badge-toast-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
        >
          <motion.div
            className="badge-toast-card"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="badge-toast-glow" />
            <span className="badge-toast-icon">✦</span>
            <span className="badge-toast-eyebrow">Milestone reached</span>
            <span className="badge-toast-title">{badge.label}</span>
            <span className="badge-toast-desc">{badge.description}</span>
            <button className="badge-toast-dismiss" onClick={onDismiss}>
              Continue
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
