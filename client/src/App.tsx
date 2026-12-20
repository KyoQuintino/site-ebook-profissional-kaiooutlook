import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Redirect, Route, Switch, Router as WouterRouter } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

import BookLanding from "@/pages/BookLanding";
import Admin from "@/pages/Admin";

function AppRoutes() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"}><Redirect to="/vitrine" /></Route>
      <Route path={"/vitrine"} component={Home} />
      <Route path={"/admin"} component={Admin} />
      <Route path={"/como-fazer-amigos-e-influenciar-pessoas"} component={BookLanding} />
      <Route path={"/triade-do-tempo"} component={BookLanding} />
      <Route path={"/101-sucos-detox"} component={BookLanding} />
      <Route path={"/pnl-segredo"} component={BookLanding} />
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
        switchable
      >
        <TooltipProvider>
          <Toaster />
          <WouterRouter base={import.meta.env.BASE_URL.slice(0, -1)}><AppRoutes /></WouterRouter>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
