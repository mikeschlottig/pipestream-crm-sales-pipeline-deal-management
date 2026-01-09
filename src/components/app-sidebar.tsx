import React from "react";
import {
  Kanban,
  Calendar,
  Users,
  BarChart3,
  Mail,
  Settings,
  Search,
  Zap,
  Layers,
  FileBarChart
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInput,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { NavLink } from "react-router-dom";
export function AppSidebar(): JSX.Element {
  const primaryMenu = [
    { icon: Kanban, label: "Deals", path: "/" },
    { icon: Calendar, label: "Activities", path: "/activities" },
    { icon: Mail, label: "Mail", path: "/mail" },
    { icon: Users, label: "Contacts", path: "/contacts" },
    { icon: BarChart3, label: "Insights", path: "/insights" },
  ];
  const enterpriseMenu = [
    { icon: FileBarChart, label: "Reports", path: "/reports" },
    { icon: Zap, label: "Workflows", path: "/workflows" },
    { icon: Layers, label: "Integrations", path: "/integrations" },
  ];
  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="py-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Kanban className="h-5 w-5" />
          </div>
          <span className="font-bold text-lg tracking-tight group-data-[collapsible=icon]:hidden">
            PipeStream
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <div className="px-3 mb-4 group-data-[collapsible=icon]:hidden">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <SidebarInput placeholder="Quick search..." className="pl-8 bg-muted/50 border-none h-9" />
          </div>
        </div>
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Sales</SidebarGroupLabel>
          <SidebarMenu>
            {primaryMenu.map((item) => (
              <SidebarMenuItem key={item.label}>
                <NavLink to={item.path} className={({ isActive }) => cn(
                  "w-full flex items-center",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {({ isActive }) => (
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      className={cn(
                        "h-10 transition-colors",
                        isActive ? "bg-accent text-accent-foreground font-semibold" : "hover:bg-muted"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  )}
                </NavLink>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Enterprise</SidebarGroupLabel>
          <SidebarMenu>
            {enterpriseMenu.map((item) => (
              <SidebarMenuItem key={item.label}>
                <NavLink to={item.path} className={({ isActive }) => cn(
                  "w-full flex items-center",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {({ isActive }) => (
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.label}
                      className={cn(
                        "h-10 transition-colors",
                        isActive ? "bg-accent text-accent-foreground font-semibold" : "hover:bg-muted"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  )}
                </NavLink>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <NavLink to="/settings" className="w-full">
              <SidebarMenuButton tooltip="Settings" className="h-10">
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </SidebarMenuButton>
            </NavLink>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}