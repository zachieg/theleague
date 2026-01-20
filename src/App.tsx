import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DPLProvider } from "@/context/DPLContext";
import Navigation from "@/components/Navigation";
import Index from "./pages/Index";
import ThisWeek from "./pages/ThisWeek";
import Rankings from "./pages/Rankings";
import TheBook from "./pages/TheBook";
import LeyjOfTheWeek from "./pages/LeyjOfTheWeek";
import Standings from "./pages/Standings";
import Photos from "./pages/Photos";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <DPLProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Navigation />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/this-week" element={<ThisWeek />} />
            <Route path="/rankings" element={<Rankings />} />
            <Route path="/book" element={<TheBook />} />
            <Route path="/leyj" element={<LeyjOfTheWeek />} />
            <Route path="/standings" element={<Standings />} />
            <Route path="/photos" element={<Photos />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </DPLProvider>
  </QueryClientProvider>
);

export default App;
