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
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Loader2 } from 'lucide-react';
import type { Deal } from '@shared/types';
import { toast } from 'sonner';
import { SearchSelect } from './SearchSelect';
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
          <DialogDescription>Quickly create deals by searching for existing accounts or creating new ones on the fly.</DialogDescription>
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
                        <SelectTrigger className="bg-secondary">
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
                <FormItem className="flex flex-col">
                  <FormLabel>Organization</FormLabel>
                  <SearchSelect
                    placeholder="Select or Create Org"
                    searchUrl="/api/organizations/search"
                    createUrl="/api/organizations"
                    value={field.value}
                    onValueChange={field.onChange}
                    createPayload={(name) => ({ name, createdAt: Date.now() })}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contactId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Contact Person (Optional)</FormLabel>
                  <SearchSelect
                    placeholder="Select or Create Contact"
                    searchUrl="/api/contacts/search"
                    createUrl="/api/contacts"
                    value={field.value}
                    onValueChange={field.onChange}
                    createPayload={(name) => ({ 
                      name, 
                      email: `${name.toLowerCase().replace(/\s/g, '.')}@temp.com`,
                      createdAt: Date.now() 
                    })}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="submit" disabled={mutation.isPending} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold h-11">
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