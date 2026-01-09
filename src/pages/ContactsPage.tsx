import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Plus, User, Building2 } from "lucide-react";
import { AddContactDialog } from '@/components/crm/AddContactDialog';
import { AddOrganizationDialog } from '@/components/crm/AddOrganizationDialog';
import { 
  Plus, 
  Search, 
  Mail, 
  Phone, 
  Building2, 
  User, 
  MoreVertical, 
  Trash2, 
  Edit 
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Contact, Organization } from '@shared/types';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from 'sonner';
export function ContactsPage() {
  const queryClient = useQueryClient();
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [addOrgOpen, setAddOrgOpen] = useState(false);
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();
  const { data: contactsData, isLoading: loadingContacts } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => api<{ items: Contact[] }>('/api/contacts'),
  });
  const { data: orgsData, isLoading: loadingOrgs } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => api<{ items: Organization[] }>('/api/organizations'),
  });
  const deleteContactMutation = useMutation({
    mutationFn: (id: string) => api(`/api/contacts/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success("Contact deleted");
    }
  }, [queryClient]);
  
  const handleContactCreated = () => {
    queryClient.invalidateQueries({ queryKey: ['contacts'] });
    toast.success("Contact created");
  };
  
  const handleOrgCreated = () => {
    queryClient.invalidateQueries({ queryKey: ['organizations'] });
    toast.success("Organization created");
  };
  const contacts = (contactsData?.items ?? []).filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email.toLowerCase().includes(search.toLowerCase())
  );
  const organizations = (orgsData?.items ?? []).filter(o =>
    o.name.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
            <p className="text-muted-foreground">Manage your people and organizations in one place.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-8 bg-background"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={() => setAddContactOpen(true)}
                className="bg-primary text-primary-foreground flex items-center gap-2"
              >
                <User className="h-4 w-4" /> Person
              </Button>
              <Button 
                variant="outline"
                onClick={() => setAddOrgOpen(true)}
                className="flex items-center gap-2"
              >
                <Building2 className="h-4 w-4" /> Org
              </Button>
            </Button>
          </div>
        </div>
        <Tabs defaultValue="people" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="people" className="flex items-center gap-2">
              <User className="h-4 w-4" /> People
            </TabsTrigger>
            <TabsTrigger value="organizations" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" /> Organizations
            </TabsTrigger>
          </TabsList>
          <TabsContent value="people" className="bg-card rounded-lg border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingContacts ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : contacts.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No contacts found.</TableCell></TableRow>
                ) : contacts.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        {c.email}
                      </div>
                    </TableCell>
                    <TableCell>{c.phone || '--'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(c.createdAt, 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem><Edit className="h-4 w-4 mr-2" /> Edit</DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => deleteContactMutation.mutate(c.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="organizations" className="bg-card rounded-lg border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingOrgs ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : organizations.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No organizations found.</TableCell></TableRow>
                ) : organizations.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-bold flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      {o.name}
                    </TableCell>
                    <TableCell>{o.industry || '--'}</TableCell>
                    <TableCell className="text-blue-600 hover:underline cursor-pointer">{o.website || '--'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(o.createdAt, 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem><Edit className="h-4 w-4 mr-2" /> Edit</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>
      </div>
      <AddContactDialog 
        open={addContactOpen} 
        onOpenChange={setAddContactOpen}
      />
      <AddOrganizationDialog 
        open={addOrgOpen} 
        onOpenChange={setAddOrgOpen}
      />
    </AppLayout>
  );
}