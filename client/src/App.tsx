import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/dashboard/Dashboard";
import NewValuation from "./pages/dashboard/NewValuation";
import EBITDAForm from "./pages/dashboard/valuations/EBITDAForm";
import DCFForm from "./pages/dashboard/valuations/DCFForm";
import ValuationResult from "./pages/dashboard/ValuationResult";
import ComprehensiveValuation from "./pages/dashboard/ComprehensiveValuation";
import ComprehensiveResult from "./pages/dashboard/ComprehensiveResult";
import ValuationModeSelection from "./pages/dashboard/ValuationModeSelection";
import DetailedValuation from "./pages/dashboard/DetailedValuation";
import DetailedValuationResult from "./pages/dashboard/DetailedValuationResult";
import CompareValuations from "./pages/dashboard/CompareValuations";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/dashboard/valuation-mode"} component={ValuationModeSelection} />
      <Route path={" /dashboard/new-valuation"} component={NewValuation} />
      <Route path={"/dashboard/valuation/ebitda"} component={EBITDAForm} />
      <Route path={"/dashboard/valuation/dcf"} component={DCFForm} />
      <Route path={"/dashboard/comprehensive-valuation"} component={ComprehensiveValuation} />
      <Route path={"/dashboard/comprehensive-result"} component={ComprehensiveResult} />
      <Route path="/dashboard/detailed-valuation" component={DetailedValuation} />
      <Route path="/dashboard/detailed-valuation/result/:id" component={DetailedValuationResult} />
      <Route path="/dashboard/compare" component={CompareValuations} />
      <Route path={"/dashboard/result/:method"} component={ValuationResult} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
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
