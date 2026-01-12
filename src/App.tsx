import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import NewVehicle from "./pages/user/NewVehicle";
import AgencyReview from "./pages/agency/AgencyReview";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/vehicles/new" element={<NewVehicle />} />
            <Route path="/vehicles" element={<Dashboard />} />
            <Route path="/requests" element={<Dashboard />} />
            <Route path="/requests/:id" element={<Dashboard />} />
            <Route path="/notifications" element={<Dashboard />} />
            <Route path="/agency/reviews" element={<Dashboard />} />
            <Route path="/agency/review/:id" element={<AgencyReview />} />
            <Route path="/agency/requests" element={<Dashboard />} />
            <Route path="/agency/users" element={<Dashboard />} />
            <Route path="/rto/verifications" element={<Dashboard />} />
            <Route path="/rto/verify/:id" element={<Dashboard />} />
            <Route path="/rto/approved" element={<Dashboard />} />
            <Route path="/rto/stats" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
