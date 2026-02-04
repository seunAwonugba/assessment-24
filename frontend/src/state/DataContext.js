import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [state, setState] = useState({
    items: [],
    meta: null,
    loading: false,
    error: null,
  });

  const fetchItems = useCallback(async ({ page = 1, limit = 20, q = '' } = {}) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(limit));
      if (q.trim()) {
        params.set('q', q.trim());
      }

      const url = `http://localhost:3001/api/items?${params.toString()}`;
      
      const response = await fetch(url);
      console.log("response", response);
      

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const json = await response.json();

      setState({
        items: Array.isArray(json.data) ? json.data : [],
        meta: json.meta && typeof json.meta === 'object' ? json.meta : null,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error('Fetch items failed:', err);
      setState(prev => ({
        ...prev,
        loading: false,
        error: err.message || 'Failed to load items',
      }));
    }
  }, []);

  const value = {
    items: state.items,
    meta: state.meta,
    loading: state.loading,
    error: state.error,
    fetchItems,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => {
  const context = useContext(DataContext);
  if (context === null) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};