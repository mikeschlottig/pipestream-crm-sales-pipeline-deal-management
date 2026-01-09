import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useStore } from '@/lib/store';
import { useShallow } from 'zustand/react/shallow';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Loader2 } from 'lucide-react';
import type { Deal, Organization, Contact } from '@shared/types';
import { toast } from 'sonner';
const dealSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  value: z.string().min(1).refine((val) => { const num = Number(val); return !isNaN(num) && num >= 0; }, { message: 'Value must be a valid number >= 0' }),
  orgId: z.string().min(1, "Organization is required"),
  contactId: z.string().optional(),
  stageId: z.string().min(1, "Stage is required"),
});
type FormData = {
  title: string;
  value: string;
  orgId: string;
  contactId?: string;
  stageId: string;
};
interface AddDealDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function AddDealDialog({ open, onOpenChange }: AddDealDialogProps) {
  const queryClient = useQueryClient();
  const columns = useStore(useShallow((s) => s.columns));
  const addDealAction = useStore((s) => s.addDeal);
  const { data: orgsData } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => api<{ items: Organization[] }>('/api/organizations'),
  });
  const { data: contactsData } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => api<{ items: Contact[] }>('/api/contacts'),
  });
  const organizations = orgsData?.items ?? [];
  const contacts = contactsData?.items ?? [];
  const form = useForm<FormData>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      title: "",
      value: "0",
      orgId: "",
      contactId: undefined,
      stageId: "lead-in",
    },
  });
  const mutation = useMutation({
    mutationFn: (values: any) => api<Deal>('/api/deals', {
      method: 'POST',
      body: JSON.stringify({
        ...values,
        currency: 'USD'
      })
    }),
    onSuccess: (newDeal: Deal) => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      addDealAction(newDeal);
      form.reset();
      onOpenChange(false);
      toast.success("Deal created successfully");
    }
  });
  const onSubmit = (data: FormData) => {
    mutation.mutate({
      ...data,
      value: Number(data.value),
    });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Deal</DialogTitle>
          <DialogDescription>Link your deal to organizations and contacts for better tracking.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deal Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Q4 Cloud Subscription" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Value ($)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="stageId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stage</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select stage" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {columns.map((col) => (
                          <SelectItem key={col.id} value={col.id}>{col.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="orgId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || undefined}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select organization" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {organizations.map((org) => (
                        <SelectItem key={org.id} value={org.id}>{org.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contactId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Person (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || undefined}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select contact" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {contacts.map((contact) => (
                        <SelectItem key={contact.id} value={contact.id}>{contact.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="submit" disabled={mutation.isPending} className="w-full bg-green-600 hover:bg-green-700 text-white">
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Deal
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}