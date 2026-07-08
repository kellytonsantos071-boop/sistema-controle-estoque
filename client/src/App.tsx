import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Dashboard from "@/pages/Dashboard";
import Categorias from "@/pages/Categorias";
import Fornecedores from "@/pages/Fornecedores";
import Produtos from "@/pages/Produtos";
import Entradas from "@/pages/Entradas";
import Saidas from "@/pages/Saidas";
import Relatorios from "@/pages/Relatorios";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { ProtectedRoute } from "./components/ProtectedRoute";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/dashboard"}>
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>
      <Route path={"/categorias"}>
        <ProtectedRoute>
          <Categorias />
        </ProtectedRoute>
      </Route>
      <Route path={"/fornecedores"}>
        <ProtectedRoute>
          <Fornecedores />
        </ProtectedRoute>
      </Route>
      <Route path={"/produtos"}>
        <ProtectedRoute>
          <Produtos />
        </ProtectedRoute>
      </Route>
      <Route path={"/entradas"}>
        <ProtectedRoute>
          <Entradas />
        </ProtectedRoute>
      </Route>
      <Route path={"/saidas"}>
        <ProtectedRoute>
          <Saidas />
        </ProtectedRoute>
      </Route>
      <Route path={"/relatorios"}>
        <ProtectedRoute>
          <Relatorios />
        </ProtectedRoute>
      </Route>
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
