import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { roleById, type RoleId } from '../data/roles';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Tapping a role adds it; a third replaces the second; tapping a picked one removes it */
export function toggleRole(roles: RoleId[], id: RoleId): RoleId[] {
  if (roles.includes(id)) return roles.filter((r) => r !== id);
  return roles.length < 2 ? [...roles, id] : [roles[0], id];
}

/**
 * The two places a role can go, Main and Second, so it is plain at a glance
 * that a plan can cover two jobs. Slots fill as roles are picked.
 */
export function RoleSlots({ roles, onRemove, title = 'Pick up to 2 roles' }: { roles: RoleId[]; onRemove?: (id: RoleId) => void; title?: string }) {
  const reduce = useReducedMotion();
  const slots: { label: string; empty: string }[] = [
    { label: 'Main role', empty: 'Tap a role below' },
    { label: 'Second role', empty: 'Optional. Applying for two kinds of jobs? Add it here' },
  ];
  return (
    <div className="role-slots" aria-live="polite">
      <div className="role-slots-head">
        <p className="role-slots-title display">{title}</p>
        <p className="role-slots-line">Two roles make one plan: the deeper DSA set of the two, both roles’ courses, and interview topics for both</p>
      </div>
      <div className="role-slots-row">
        {slots.map((s, i) => {
          const id = roles[i];
          const role = id ? roleById(id) : undefined;
          return (
            <div key={s.label} className={`role-slot${role ? ' filled' : ''}`}>
              <span className="role-slot-win" aria-hidden />
              <span className="role-slot-text">
                <span className="role-slot-label">{s.label}</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={id ?? 'empty'}
                    className={role ? 'role-slot-name' : 'role-slot-empty'}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE }}
                  >
                    {role ? role.name : s.empty}
                  </motion.span>
                </AnimatePresence>
              </span>
              {role && onRemove && (
                <button type="button" className="icon-btn role-slot-x" onClick={() => onRemove(role.id)} aria-label={`Remove ${role.name}`}>
                  <X size={16} strokeWidth={1.5} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
