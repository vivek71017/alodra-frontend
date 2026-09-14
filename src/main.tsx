import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import App from "./App";
import { store } from "./store/store";
import { queryClient } from "./lib/queryClient";
import { UiProvider } from "./store/UiContext";
import { ToastProvider } from "./store/ToastContext";
import { ThemeProvider } from "./store/ThemeContext";
import "./lib/api"; // registers axios interceptors before any request fires
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      <ThemeProvider>
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter>
              <ToastProvider>
                <UiProvider>
                  <App />
                </UiProvider>
              </ToastProvider>
            </BrowserRouter>
          </QueryClientProvider>
        </Provider>
      </ThemeProvider>
    </HelmetProvider>
  </StrictMode>
);
