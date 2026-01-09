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
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Loader2 } from 'lucide-react';
import { type Resolver } from 'react-hook-form';
import type { Deal } from '@shared/types';
const dealSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  value: z.string().transform(val => Number(val)).pipe(z.number().min(0, 'Value must be >= 0')).refine(num => !isNaN(num), 'Invalid number'),
  company: z.string().min(2, "Company is required"),
  stageId: z.string().min(1, "Stage is required"),
});
type DealFormValues = z.infer<typeof dealSchema>;

type FormData = {
  title: string;
  value: string;
  company: string;
  stageId: string;
};
interface AddDealDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function AddDealDialog({ open, onOpenChange }: AddDealDialogProps) {
  const queryClient = useQueryClient();
  const columns = useStore((s) => s.columns);
  const form = useForm<FormData>({
    resolver: zodResolver(dealSchema) as unknown as Resolver<FormData, any>,
    defaultValues: {
      title: "",
      value: "0",
      company: "",
      stageId: "lead-in",
    },
  });
  const mutation = useMutation({
    mutationFn: (values: DealFormValues) => api<Deal>('/api/deals', {
      method: 'POST',
      body: JSON.stringify({
        ...values,
        currency: 'USD'
      })
    }),
    onSuccess: (newDeal: Deal) => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      useStore.getState().addDeal(newDeal);
      form.reset();
      onOpenChange(false);
    }
  });
  const onSubmit = (data: FormData) => {
    const values: DealFormValues = {
      ...data,
      value: Number(data.value)
    };
    mutation.mutate(values);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Deal</DialogTitle>
          <DialogDescription>Add details for the new sales deal opportunity.</DialogDescription>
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
                    <Select onValueChange={field.onChange} value={field.value ?? ""}>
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
              name="company"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Acme Corp" {...field} />
                  </FormControl>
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