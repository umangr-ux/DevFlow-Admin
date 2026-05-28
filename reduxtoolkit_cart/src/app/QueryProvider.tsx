"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, onlineManager, focusManager } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAppSelector } from "../store/hooks";

// Create persister only on client-side
let clientPersister: ReturnType<typeof createSyncStoragePersister> | undefined;
if (typeof window !== "undefined") {
  clientPersister = createSyncStoragePersister({
    storage: window.localStorage,
    key: "DEVSTREAM_PRODUCTS_CACHE",
  });
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const isOfflineSimulated = useAppSelector((s) => s.ui.isOfflineSimulated);

  // Initialize QueryClient within state to prevent sharing client across requests if SSR occurs
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 15, // 15 seconds staleTime
            gcTime: 1000 * 60 * 10, // 10 minutes cache/garbage collection time
            retry: 2, // retry twice on failure
            retryDelay: (attempt) => Math.min(attempt * 1000, 3000), // delay retry 1s, 2s...
            refetchOnWindowFocus: false, // disable auto refetch when focus returns (stops unwanted calls during input clicks)
            refetchOnReconnect: true, // auto refetch on network reconnect
            networkMode: "online", // pauses queries when offline
            structuralSharing: true, // keep reference identity for unchanged data
          },
          mutations: {
            retry: 1, // retry failed mutations once
            retryDelay: 1500,
            networkMode: "online",
          },
        },
      })
  );

  // Bind TanStack Query onlineManager and focusManager to offline simulations
  useEffect(() => {
    // Sync browser's actual connection
    const handleOnlineStatus = () => {
      if (isOfflineSimulated) {
        onlineManager.setOnline(false);
      } else {
        onlineManager.setOnline(navigator.onLine);
      }
    };

    window.addEventListener("online", handleOnlineStatus);
    window.addEventListener("offline", handleOnlineStatus);

    // Initial sync
    handleOnlineStatus();

    return () => {
      window.removeEventListener("online", handleOnlineStatus);
      window.removeEventListener("offline", handleOnlineStatus);
    };
  }, [isOfflineSimulated]);

  // Support for custom focus simulator or standard focus sync
  useEffect(() => {
    // Synchronize default window focus events
    focusManager.setEventListener((handleFocus) => {
      const onFocus = () => handleFocus(true);
      const onBlur = () => handleFocus(false);

      window.addEventListener("focus", onFocus);
      window.addEventListener("blur", onBlur);

      return () => {
        window.removeEventListener("focus", onFocus);
        window.removeEventListener("blur", onBlur);
      };
    });
  }, []);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: clientPersister!,
        maxAge: 1000 * 60 * 60 * 24, // Keep offline cache for 24 hours
        dehydrateOptions: {
          shouldDehydrateQuery: (query) => {
            // Only cache successful product queries, not reviews or mutated logs
            const queryKey = query.queryKey[0];
            return queryKey === "products" || queryKey === "categories";
          },
        },
      }}
    >
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </PersistQueryClientProvider>
  );
}
