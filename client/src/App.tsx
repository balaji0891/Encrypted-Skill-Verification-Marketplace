import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { DashboardLayout } from "@/components/dashboard-layout";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import FreelancerDashboard from "@/pages/freelancer/dashboard";
import FreelancerProfile from "@/pages/freelancer/profile";
import BrowseJobs from "@/pages/freelancer/jobs";
import FreelancerMatches from "@/pages/freelancer/matches";
import MyApplications from "@/pages/freelancer/my-applications";
import FreelancerInvoices from "@/pages/freelancer/invoices";
import EmployerDashboard from "@/pages/employer/dashboard";
import PostJob from "@/pages/employer/post-job";
import EmployerJobs from "@/pages/employer/jobs";
import EmployerMatches from "@/pages/employer/matches";
import EmployerApplications from "@/pages/employer/applications";
import EmployerInvoices from "@/pages/employer/invoices";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      
      <Route path="/freelancer">
        {() => (
          <DashboardLayout userType="freelancer">
            <FreelancerDashboard />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/freelancer/profile">
        {() => (
          <DashboardLayout userType="freelancer">
            <FreelancerProfile />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/freelancer/jobs">
        {() => (
          <DashboardLayout userType="freelancer">
            <BrowseJobs />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/freelancer/matches">
        {() => (
          <DashboardLayout userType="freelancer">
            <FreelancerMatches />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/freelancer/applications">
        {() => (
          <DashboardLayout userType="freelancer">
            <MyApplications />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/freelancer/invoices">
        {() => (
          <DashboardLayout userType="freelancer">
            <FreelancerInvoices />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/employer">
        {() => (
          <DashboardLayout userType="employer">
            <EmployerDashboard />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/employer/post-job">
        {() => (
          <DashboardLayout userType="employer">
            <PostJob />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/employer/jobs">
        {() => (
          <DashboardLayout userType="employer">
            <EmployerJobs />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/employer/matches">
        {() => (
          <DashboardLayout userType="employer">
            <EmployerMatches />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/employer/applications">
        {() => (
          <DashboardLayout userType="employer">
            <EmployerApplications />
          </DashboardLayout>
        )}
      </Route>

      <Route path="/employer/invoices">
        {() => (
          <DashboardLayout userType="employer">
            <EmployerInvoices />
          </DashboardLayout>
        )}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
