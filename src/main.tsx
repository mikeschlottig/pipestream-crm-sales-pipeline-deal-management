import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css';
// Pages
import { HomePage } from '@/pages/HomePage';
import { ContactsPage } from '@/pages/ContactsPage';
import { ActivitiesPage } from '@/pages/ActivitiesPage';
import { InsightsPage } from '@/pages/InsightsPage';
import { MailPage } from '@/pages/MailPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { WorkflowsPage } from '@/pages/WorkflowsPage';
import { IntegrationsPage } from '@/pages/IntegrationsPage';
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});
const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/contacts",
    element: <ContactsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/activities",
    element: <ActivitiesPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/insights",
    element: <InsightsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/mail",
    element: <MailPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/settings",
    element: <SettingsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/reports",
    element: <ReportsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/workflows",
    element: <WorkflowsPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/integrations",
    element: <IntegrationsPage />,
    errorElement: <RouteErrorBoundary />,
  },
]);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>
);