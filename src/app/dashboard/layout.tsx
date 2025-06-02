
'use client'; 

import { AppHeader } from '@/components/navigation/AppHeader';
import { Suspense } from 'react';

// DashboardLayoutContent no longer needed to pass searchParams as AppHeader and ChatPopup handle it internally
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Suspense for AppHeader is handled within AppHeader itself if its children use useSearchParams
  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}
