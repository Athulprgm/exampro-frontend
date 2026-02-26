import { Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { routes } from "./routes";
import ProtectedRoute from "./components/ProtectedRoute";

import { ConfirmProvider } from "./context/ConfirmContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const renderRoutes = (routes) => {
    return routes.map((route) => {
      const Element = route.element;
      const content = route.public ? (
        Element
      ) : (
        <ProtectedRoute allowedRoles={route.role ? [route.role] : null}>
          {Element}
        </ProtectedRoute>
      );

      return (
        <Route key={route.path} path={route.path} element={content}>
          {route.children && renderRoutes(route.children)}
        </Route>
      );
    });
  };

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <ThemeProvider>
          <ConfirmProvider>
            <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] font-sans antialiased transition-colors duration-300">
              <Suspense
                fallback={
                  <div className="flex items-center justify-center min-h-screen bg-[var(--background)]">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                      <p className="text-sm font-medium animate-pulse text-[var(--muted)]">
                        Igniting ExamSeatPro...
                      </p>
                    </div>
                  </div>
                }
              >
                <Routes>{renderRoutes(routes)}</Routes>
              </Suspense>
            </div>
            <ToastContainer
              position="top-right"
              autoClose={2000}
              hideProgressBar={false}
              newestOnTop={true}
              closeOnClick
              theme="dark"
            />
          </ConfirmProvider>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
