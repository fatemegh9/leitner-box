import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from 'react';
import { initState, pickData, reducer, type Action } from './logic/reducer';
import { loadData, saveData } from './logic/storage';
import type { AppState } from './types';

interface Store {
  state: AppState;
  dispatch: Dispatch<Action>;
  warning: string | null;
  dismissWarning: () => void;
  storageFailed: boolean;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(loadData);
  const [state, dispatch] = useReducer(reducer, loaded.data, initState);
  const [warning, setWarning] = useState(loaded.warning);
  const [storageFailed, setStorageFailed] = useState(false);

  useEffect(() => {
    setStorageFailed(!saveData(pickData(state)));
  }, [state.decks, state.cards, state.session, state.settings]);

  return (
    <StoreContext.Provider value={{ state, dispatch, warning, dismissWarning: () => setWarning(null), storageFailed }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
