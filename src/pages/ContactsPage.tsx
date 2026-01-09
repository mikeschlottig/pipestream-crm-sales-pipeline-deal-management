import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Mail, Phone, Building2, User } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Contact, Organization } from '@shared/types';
import { format } from 'date-fns';
export function ContactsPage() {
  const [search, setSearch] = useState('');
  const { data: contactsData, isLoading: loadingContacts } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => api<{ items: Contact[] }>('/api/contacts'),
  });
  const { data: orgsData, isLoading: loadingOrgs } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => api<{ items: Organization[] }>('/api/organizations'),
  });
  const contacts = contactsData?.items ?? [];
  const organizations = orgsData?.items ?? [];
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
            <Button className="bg-primary text-primary-foreground">
              <Plus className="h-4 w-4 mr-2" /> Add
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
          <TabsContent value="people" className="bg-card rounded-lg border shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingContacts ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : contacts.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No contacts found.</TableCell></TableRow>
                ) : contacts.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        {c.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                        {c.phone || '--'}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(c.createdAt, 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
          <TabsContent value="organizations" className="bg-card rounded-lg border shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead>Added</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingOrgs ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : organizations.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No organizations found.</TableCell></TableRow>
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}