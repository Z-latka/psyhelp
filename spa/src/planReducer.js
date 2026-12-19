import { directions } from './directions.js';

const knownDirections = new Set(directions.map(({ id }) => id));
export const MAX_SESSIONS = 12;

export function restorePlan(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  const seen = new Set();
  for (const entry of value) {
    if (!knownDirections.has(entry?.id) || seen.has(entry.id)) continue;
    if (!Number.isInteger(entry.sessions) || entry.sessions < 1 || entry.sessions > MAX_SESSIONS) continue;
    result.push({ id: entry.id, sessions: entry.sessions });
    seen.add(entry.id);
  }
  return result;
}

export function planReducer(plan, action) {
  const { id } = action;
  switch (action.type) {
    case 'ADD_DIRECTION':
      if (!knownDirections.has(id) || plan.some((item) => item.id === id)) return plan;
      return [...plan, { id, sessions: 1 }];
    case 'REMOVE_DIRECTION':
      return plan.some((item) => item.id === id) ? plan.filter((item) => item.id !== id) : plan;
    case 'CHANGE_SESSIONS': {
      if (action.delta !== 1 && action.delta !== -1) return plan;
      const current = plan.find((item) => item.id === id);
      if (!current) return plan;
      const sessions = current.sessions + action.delta;
      if (sessions < 1 || sessions > MAX_SESSIONS) return plan;
      return plan.map((item) => item === current ? { ...item, sessions } : item);
    }
    default:
      return plan;
  }
}
