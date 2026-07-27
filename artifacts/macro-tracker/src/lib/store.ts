import { useState, useEffect, useCallback } from 'react';

export type Food = {
  id: string;
  name: string;
  servingLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type LogEntry = {
  id: string;
  foodId: string;
  foodName: string;
  servingLabel: string;
  amount: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  timestamp: number;
};

export type Settings = {
  calorieMin: number;
  calorieMax: number;
  proteinMin: number;
  proteinMax: number;
};

const DEFAULT_SETTINGS: Settings = {
  calorieMin: 1800,
  calorieMax: 2200,
  proteinMin: 150,
  proteinMax: 200,
};

// Simple event emitter for cross-component state sync
const listeners = new Map<string, Set<() => void>>();

function emitChange(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

function subscribe(key: string, listener: () => void) {
  if (!listeners.has(key)) {
    listeners.set(key, new Set());
  }
  listeners.get(key)!.add(listener);
  return () => {
    listeners.get(key)?.delete(listener);
  };
}

function getStored<T>(key: string, fallback: T): T {
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (error) {
    console.warn('Error reading from localStorage', error);
    return fallback;
  }
}

function setStored<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    emitChange(key);
  } catch (error) {
    console.warn('Error writing to localStorage', error);
  }
}

export function useSettings() {
  const key = 'macro_settings';
  const [settings, setSettingsState] = useState<Settings>(() => getStored(key, DEFAULT_SETTINGS));

  useEffect(() => {
    return subscribe(key, () => {
      setSettingsState(getStored(key, DEFAULT_SETTINGS));
    });
  }, []);

  const updateSettings = useCallback((newSettings: Partial<Settings>) => {
    const updated = { ...getStored(key, DEFAULT_SETTINGS), ...newSettings };
    setStored(key, updated);
  }, []);

  return { settings, updateSettings };
}

export function useFoods() {
  const key = 'macro_foods';
  const [foods, setFoodsState] = useState<Food[]>(() => getStored(key, []));

  useEffect(() => {
    return subscribe(key, () => {
      setFoodsState(getStored(key, []));
    });
  }, []);

  const addFood = useCallback((food: Omit<Food, 'id'>) => {
    const current = getStored<Food[]>(key, []);
    const newFood = { ...food, id: crypto.randomUUID() };
    setStored(key, [...current, newFood]);
  }, []);

  const updateFood = useCallback((id: string, updates: Omit<Food, 'id'>) => {
    const current = getStored<Food[]>(key, []);
    setStored(key, current.map(f => f.id === id ? { ...f, ...updates } : f));
  }, []);

  const deleteFood = useCallback((id: string) => {
    const current = getStored<Food[]>(key, []);
    setStored(key, current.filter(f => f.id !== id));
  }, []);

  return { foods, addFood, updateFood, deleteFood };
}

export function useDailyLog(dateStr: string) {
  const key = `macro_log_${dateStr}`;
  const [log, setLogState] = useState<LogEntry[]>(() => getStored(key, []));

  useEffect(() => {
    setLogState(getStored(key, [])); // reset on date change
    return subscribe(key, () => {
      setLogState(getStored(key, []));
    });
  }, [dateStr, key]);

  const addEntry = useCallback((entry: Omit<LogEntry, 'id' | 'timestamp'>) => {
    const current = getStored<LogEntry[]>(key, []);
    const newEntry = { ...entry, id: crypto.randomUUID(), timestamp: Date.now() };
    setStored(key, [...current, newEntry]);
  }, [key]);

  const deleteEntry = useCallback((id: string) => {
    const current = getStored<LogEntry[]>(key, []);
    setStored(key, current.filter(e => e.id !== id));
  }, [key]);

  const clearDay = useCallback(() => {
    setStored(key, []);
  }, [key]);

  return { log, addEntry, deleteEntry, clearDay };
}

export type HistoryDay = {
  date: string; // YYYY-MM-DD
  archivedAt: number;
  entries: LogEntry[];
  totals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
};

export function useHistory() {
  const key = 'macro_history';
  const [history, setHistoryState] = useState<HistoryDay[]>(() => getStored(key, []));

  useEffect(() => {
    return subscribe(key, () => setHistoryState(getStored(key, [])));
  }, []);

  const saveDay = useCallback((day: HistoryDay) => {
    const current = getStored<HistoryDay[]>(key, []);
    const filtered = current.filter(d => d.date !== day.date);
    setStored(key, [day, ...filtered]);
  }, []);

  const deleteDay = useCallback((date: string) => {
    const current = getStored<HistoryDay[]>(key, []);
    setStored(key, current.filter(d => d.date !== date));
  }, []);

  return { history, saveDay, deleteDay };
}

export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
