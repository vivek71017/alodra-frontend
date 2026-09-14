import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import authReducer from "../store/authSlice";
import { UiProvider } from "../store/UiContext";
import { ToastProvider } from "../store/ToastContext";
import { ThemeProvider } from "../store/ThemeContext";

function AllProviders({ children, initialRoute = "/" }: { children: ReactNode; initialRoute?: string }) {
  const store = configureStore({ reducer: { auth: authReducer } });
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return (
    <HelmetProvider>
      <ThemeProvider>
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={[initialRoute]}>
              <ToastProvider>
                <UiProvider>{children}</UiProvider>
              </ToastProvider>
            </MemoryRouter>
          </QueryClientProvider>
        </Provider>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export function renderWithProviders(ui: ReactElement, options?: { initialRoute?: string }) {
  return render(ui, {
    wrapper: ({ children }) => <AllProviders initialRoute={options?.initialRoute}>{children}</AllProviders>,
  });
}

export * from "@testing-library/react";
