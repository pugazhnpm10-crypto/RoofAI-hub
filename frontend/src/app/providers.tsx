"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#1A1A24",
            color: "#E8E8F0",
            border: "1px solid #2A2A3E",
            borderRadius: "10px",
            fontSize: "13px",
          },
          success: { iconTheme: { primary: "#22C984", secondary: "#1A1A24" } },
          error: { iconTheme: { primary: "#FF4D6A", secondary: "#1A1A24" } },
        }}
      />
    </QueryClientProvider>
  );
}
