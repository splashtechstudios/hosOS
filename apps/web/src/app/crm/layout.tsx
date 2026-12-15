import React from 'react';
import CRMThemeProvider from '@/components/CRMThemeProvider';

export default function CRMLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CRMThemeProvider>{children}</CRMThemeProvider>;
}
