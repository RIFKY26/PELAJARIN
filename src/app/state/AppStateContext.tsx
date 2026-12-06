import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type PropsWithChildren,
} from "react";
import type { AppState } from "../../domain/models";
import { appReducer, type AppAction } from "./appReducer";
import { loadAppState, saveAppState } from "./storage";

interface AppStateContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  storageWarning: string | null;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: PropsWithChildren) {
  const [loadResult] = useState(loadAppState);
  const [state, dispatch] = useReducer(appReducer, loadResult.state);
  const [storageWarning, setStorageWarning] = useState(loadResult.warning);

  useEffect(() => {
    setStorageWarning(saveAppState(state));
  }, [state]);

  const value = useMemo(
    () => ({ state, dispatch, storageWarning }),
    [state, storageWarning],
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState harus digunakan di dalam AppStateProvider.");
  }
  return context;
}
