
'use client';

import React from 'react';
import { ThemeProvider } from 'next-themes';

// This component can wrap any client-side providers needed for the app,
// e.g., React Query, ThemeProvider, etc.
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  );
}
