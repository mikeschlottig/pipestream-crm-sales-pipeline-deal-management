import React from "react";
import { 
  Kanban, 
  Calendar, 
  Users, 
  Building2, 
  BarChart3, 
  Mail, 
  Settings, 
  Search,
  Plus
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
export function AppSidebar(): JSX.Element {
  const menuItems = [
    { icon: Kanban, label: "Deals", isActive: true },
    { icon: Calendar, label: "Activities" },
    { icon: Mail, label: "Mail" },
    { icon: Users, label: "People" },
    { icon: Building2, label: "Organizations" },
    { icon: BarChart3, label: "Insights" },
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
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton 
                  isActive={item.isActive}
                  tooltip={item.label}
                  className={cn(
                    "h-10 transition-colors",
                    item.isActive ? "bg-accent text-accent-foreground font-semibold" : "hover:bg-muted"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings" className="h-10">
              <Settings className="h-5 w-5" />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}