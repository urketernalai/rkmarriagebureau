'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_SITE_CONFIG, SiteConfigData } from '@/lib/siteConfig';

interface SiteConfigContextType {
  config: SiteConfigData;
  loading: boolean;
  refreshConfig: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextType>({
  config: DEFAULT_SITE_CONFIG,
  loading: true,
  refreshConfig: async () => {},
});

export function SiteConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteConfigData>(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/site-config');
      const data = await res.json();
      if (data.success && data.config) {
        setConfig(data.config);

        // Dynamically apply custom colors to CSS variables
        if (typeof document !== 'undefined') {
          const root = document.documentElement;
          root.style.setProperty('--primary-maroon', data.config.primaryMaroon);
          root.style.setProperty('--royal-gold', data.config.royalGold);
          root.style.setProperty('--cream-bg', data.config.creamBg);
          root.style.setProperty('--dark-maroon', data.config.darkMaroon);
          root.style.setProperty('--accent-gold', data.config.accentGold);
        }
      }
    } catch (err) {
      console.error('Failed to load site config:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  return (
    <SiteConfigContext.Provider value={{ config, loading, refreshConfig: fetchConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export const useSiteConfig = () => useContext(SiteConfigContext);
