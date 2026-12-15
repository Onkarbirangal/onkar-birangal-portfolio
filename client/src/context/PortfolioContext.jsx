import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
const PortfolioContext = createContext(null);
function PortfolioProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const refresh = useCallback(async () => {
    try {
      setError(null);
      const payload = await api.getPortfolio();
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load portfolio data.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return <PortfolioContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </PortfolioContext.Provider>;
}
function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used inside PortfolioProvider");
  return ctx;
}
export {
  PortfolioProvider,
  usePortfolio
};
