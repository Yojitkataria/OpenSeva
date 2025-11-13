import { useCallback, useMemo, useState } from 'react';

const STORAGE_KEY = 'openseva-settings';

const DEFAULT_SETTINGS = {
  savePaymentMode: false,
  roundUpEnabled: false,
  autoMonthlyDonation: {
    enabled: false,
    amount: 500,
    purpose: 'Education Wing'
  },
  alerts: {
    receipt: true,
    caseUpdates: false
  }
};

const loadSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      autoMonthlyDonation: {
        ...DEFAULT_SETTINGS.autoMonthlyDonation,
        ...(parsed.autoMonthlyDonation || {})
      },
      alerts: {
        ...DEFAULT_SETTINGS.alerts,
        ...(parsed.alerts || {})
      }
    };
  } catch (error) {
    console.warn('Failed to parse settings from storage', error);
    return DEFAULT_SETTINGS;
  }
};

const deepClone = (value) => JSON.parse(JSON.stringify(value));

const deepGet = (object, path) =>
  path.split('.').reduce((acc, key) => (acc === undefined ? acc : acc?.[key]), object);

const deepSet = (object, path, value) => {
  const keys = path.split('.');
  let cursor = object;
  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      cursor[key] = typeof value === 'function' ? value(cursor[key]) : value;
      return;
    }
    if (typeof cursor[key] !== 'object' || cursor[key] === null) {
      cursor[key] = {};
    }
    cursor = cursor[key];
  });
};

export function useSettings() {
  const [settings, setSettings] = useState(() => loadSettings());

  const persist = useCallback((next) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.warn('Failed to persist settings', error);
    }
  }, []);

  const setSetting = useCallback(
    (path, value) => {
      setSettings((prev) => {
        const next = deepClone(prev);
        deepSet(next, path, value);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const getSetting = useCallback((path) => deepGet(settings, path), [settings]);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    persist(DEFAULT_SETTINGS);
  }, [persist]);

  return useMemo(
    () => ({
      settings,
      setSetting,
      getSetting,
      resetSettings
    }),
    [getSetting, resetSettings, setSetting, settings]
  );
}

