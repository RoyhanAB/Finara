import { useCallback, useState } from "react";

export const useFinanceRefresh = (loader: () => Promise<void>) => {
  const [refreshing, setRefreshing] = useState(false);
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loader();
    } finally {
      setRefreshing(false);
    }
  }, [loader]);
  return { refreshing, refresh };
};
