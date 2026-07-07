"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, retry: 1 },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#16161f",
            color: "#e8e8f0",
            border: "1px solid #1e1e2e",
            borderRadius: "10px",
            fontSize: "13px",
          },
          success: { iconTheme: { primary: "#22c55e", secondary: "#16161f" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "#16161f" } },
        }}
      />
    </QueryClientProvider>
  );
}
