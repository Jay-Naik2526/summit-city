import { Check } from 'lucide-react';
import { useStore } from '../lib/store';

/** Done box for a problem outside the plan. Keyed by slug, so it shows in every list that has it */
export function ExtraCheck({ slug, title }: { slug: string; title: string }) {
  const { state, dispatch, model } = useStore();
  const done = Boolean(state.extra[slug]);
  return (
    <button
      className={done ? 'check extra-check on' : 'check extra-check'}
      role="checkbox"
      aria-checked={done}
      aria-label={`Mark ${title} done`}
      title={done ? `Done ${state.extra[slug]}` : 'Mark done'}
      onClick={() => dispatch({ type: 'toggleExtra', slug, date: model.today })}
    >
      {done && <Check size={12} strokeWidth={2} />}
    </button>
  );
}

