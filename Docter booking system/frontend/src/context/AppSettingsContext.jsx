import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AppSettingsContext = createContext(null);

export const AppSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    appName: 'MedBook',
    logo: '',
    primaryColor: '#3b82f6',
    adminCommissionPercentage: 10,
    contactEmail: '',
    contactPhone: '',
    address: '',
  });

  const fetchSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings/public');
      if (data?.data) {
        setSettings((prev) => ({ ...prev, ...data.data }));
      }
    } catch {
      // fail silently — use defaults
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Build the logo URL correctly
  const getLogoUrl = () => {
    if (!settings.logo) return '';
    if (settings.logo.startsWith('http')) return settings.logo;
    const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    return `${base}${settings.logo}`;
  };

  return (
    <AppSettingsContext.Provider value={{ settings, fetchSettings, getLogoUrl }}>
      {children}
    </AppSettingsContext.Provider>
  );
};

export const useAppSettings = () => {
  const ctx = useContext(AppSettingsContext);
  if (!ctx) throw new Error('useAppSettings must be used inside AppSettingsProvider');
  return ctx;
};
