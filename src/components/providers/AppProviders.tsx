'use client';

import React from 'react';

// This component can wrap any client-side providers needed for the app,
// e.g., React Query, ThemeProvider, etc.
// For now, it's a simple pass-through.

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
