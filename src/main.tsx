import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { ContactsPage } from '@/pages/ContactsPage';
import { ActivitiesPage } from '@/pages/ActivitiesPage';
import { InsightsPage } from '@/pages/InsightsPage';
import { MailPage } from '@/pages/MailPage';
import { SettingsPage } from '@/pages/SettingsPage';
const queryClient = new QueryClient();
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
]);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>,
)