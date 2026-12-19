import { createContext, useContext, useEffect, useReducer } from 'react';
import { planReducer, restorePlan } from './planReducer';
import { readStored, writeStored } from './storage';

const PlanStateContext = createContext(null);
const PlanDispatchContext = createContext(null);
const storageKey = 'psyhelp-pz24-plan';

export function PlanProvider({ children }) {
  const [plan, dispatch] = useReducer(planReducer, storageKey, (key) => restorePlan(readStored(key, [])));

  useEffect(() => writeStored(storageKey, plan), [plan]);

  // Состояние и стабильная функция dispatch имеют отдельные подписки.
  return (
    <PlanDispatchContext.Provider value={dispatch}>
      <PlanStateContext.Provider value={plan}>{children}</PlanStateContext.Provider>
    </PlanDispatchContext.Provider>
  );
}

export function usePlan() {
  return useContext(PlanStateContext);
}

export function usePlanDispatch() {
  return useContext(PlanDispatchContext);
}
