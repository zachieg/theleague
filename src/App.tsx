import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DPLProvider } from "@/context/DPLContext";
import Navigation from "@/components/Navigation";

// Lazy load all page components for better performance
const Index = lazy(() => import("./pages/Index"));
const ThisWeek = lazy(() => import("./pages/ThisWeek"));
const Rankings = lazy(() => import("./pages/Rankings"));
const TheBook = lazy(() => import("./pages/TheBook"));
const LeyjOfTheWeek = lazy(() => import("./pages/LeyjOfTheWeek"));
const Standings = lazy(() => import("./pages/Standings"));
const TheBracket = lazy(() => import("./pages/TheBracket"));
const Photos = lazy(() => import("./pages/Photos"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

// Simple loading component
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-muted-foreground">Loading...</div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <DPLProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Navigation />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/this-week" element={<ThisWeek />} />
              <Route path="/rankings" element={<Rankings />} />
              <Route path="/book" element={<TheBook />} />
              <Route path="/leyj" element={<LeyjOfTheWeek />} />
              <Route path="/standings" element={<Standings />} />
              <Route path="/bracket" element={<TheBracket />} />
              <Route path="/photos" element={<Photos />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </DPLProvider>
  </QueryClientProvider>
);

export default App;
