import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Kanban, User, Building2, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { Deal, Contact, Organization } from "@shared/types";
export function SearchCommand() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: dealsData } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api<{ items: Deal[] }>('/api/deals'),
  });
  const { data: contactsData } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => api<{ items: Contact[] }>('/api/contacts'),
  });
  const { data: orgsData } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => api<{ items: Organization[] }>('/api/organizations'),
  });
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);
  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="relative flex items-center gap-2 w-full max-w-sm rounded-md border border-input bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Quick search...</span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-background px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type to search deals, people, orgs..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Deals">
            {(dealsData?.items ?? []).slice(0, 5).map((deal) => (
              <CommandItem
                key={deal.id}
                onSelect={() => runCommand(() => navigate("/"))}
              >
                <Kanban className="mr-2 h-4 w-4" />
                <span>{deal.title}</span>
                <span className="ml-auto text-xs text-muted-foreground">${deal.value.toLocaleString()}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Contacts">
            {(contactsData?.items ?? []).slice(0, 5).map((contact) => (
              <CommandItem
                key={contact.id}
                onSelect={() => runCommand(() => navigate("/contacts"))}
              >
                <User className="mr-2 h-4 w-4" />
                <span>{contact.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{contact.email}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Organizations">
            {(orgsData?.items ?? []).slice(0, 5).map((org) => (
              <CommandItem
                key={org.id}
                onSelect={() => runCommand(() => navigate("/contacts"))}
              >
                <Building2 className="mr-2 h-4 w-4" />
                <span>{org.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{org.industry}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}