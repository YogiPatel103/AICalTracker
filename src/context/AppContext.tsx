import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { LogEntry } from '../models/LogEntry';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings as persistSettings,
  loadAllEntries,
  saveEntry as persistEntry,
  deleteEntry as persistDelete,
} from '../storage/storage';

interface AppContextType {
  entries: LogEntry[];
  settings: AppSettings;
  isLoading: boolean;
  addEntry: (entry: LogEntry) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  updateSettings: (s: Partial<AppSettings>) => Promise<void>;
  reload: () => Promise<void>;
}

const AppContext = createContext<AppContextType>({} as AppContextType);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    const [e, s] = await Promise.all([loadAllEntries(), loadSettings()]);
    setEntries(e);
    setSettings(s);
    setIsLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const addEntry = async (entry: LogEntry) => {
    await persistEntry(entry);
    setEntries((prev) => [...prev, entry]);
  };

  const removeEntry = async (id: string) => {
    await persistDelete(id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const updateSettings = async (s: Partial<AppSettings>) => {
    await persistSettings(s);
    setSettings((prev) => ({ ...prev, ...s }));
  };

  return (
    <AppContext.Provider value={{ entries, settings, isLoading, addEntry, removeEntry, updateSettings, reload }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
