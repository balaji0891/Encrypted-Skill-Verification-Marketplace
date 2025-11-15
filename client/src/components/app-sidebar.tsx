import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import {
  Users,
  Briefcase,
  Target,
  User,
  Shield,
  BriefcaseBusiness,
  FileText,
  DollarSign,
} from "lucide-react";

interface AppSidebarProps {
  userType: "freelancer" | "employer";
}

export function AppSidebar({ userType }: AppSidebarProps) {
  const [location] = useLocation();

  const freelancerMenu = [
    { title: "Dashboard", url: "/freelancer", icon: Target, testId: "link-freelancer-dashboard" },
    { title: "My Profile", url: "/freelancer/profile", icon: User, testId: "link-freelancer-profile" },
    { title: "Browse Jobs", url: "/freelancer/jobs", icon: Briefcase, testId: "link-browse-jobs" },
    { title: "My Applications", url: "/freelancer/applications", icon: FileText, testId: "link-freelancer-applications" },
    { title: "My Matches", url: "/freelancer/matches", icon: Shield, testId: "link-freelancer-matches" },
    { title: "My Invoices", url: "/freelancer/invoices", icon: DollarSign, testId: "link-freelancer-invoices" },
  ];

  const employerMenu = [
    { title: "Dashboard", url: "/employer", icon: Target, testId: "link-employer-dashboard" },
    { title: "Post Job", url: "/employer/post-job", icon: BriefcaseBusiness, testId: "link-post-job" },
    { title: "My Jobs", url: "/employer/jobs", icon: Briefcase, testId: "link-employer-jobs" },
    { title: "Applications", url: "/employer/applications", icon: FileText, testId: "link-employer-applications" },
    { title: "Candidates", url: "/employer/matches", icon: Users, testId: "link-employer-matches" },
    { title: "Invoices", url: "/employer/invoices", icon: DollarSign, testId: "link-employer-invoices" },
  ];

  const menuItems = userType === "freelancer" ? freelancerMenu : employerMenu;

  return (
    <Sidebar>
      <SidebarHeader className="p-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">FHEVM SkillMatch</h2>
            <p className="text-xs text-muted-foreground capitalize">{userType} Portal</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={item.testId}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-6">
        <div className="text-xs text-muted-foreground">
          <p className="font-medium mb-1">Powered by FHEVM</p>
          <p>All data is fully encrypted on-chain</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
