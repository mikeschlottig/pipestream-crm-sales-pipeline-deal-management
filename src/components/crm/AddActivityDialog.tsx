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
import type { Activity } from '@shared/types';
const activitySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  type: z.enum(['call', 'meeting', 'email', 'task']),
  dueDate: z.coerce.number().refine((val) => val > Date.now(), 'Due date must be in the future'),
});
type ActivityFormValues = z.infer<typeof activitySchema>;
type FormData = {
  title: string;
  type: 'call' | 'meeting' | 'email' | 'task';
  dueDate: string;
};
interface AddActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function AddActivityDialog({ open, onOpenChange }: AddActivityDialogProps) {
  const queryClient = useQueryClient();
  const form = useForm<FormData>({
    resolver: zodResolver(activitySchema) as unknown as Resolver<FormData, any>,
    defaultValues: {
      title: "",
      type: "task",
      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    },
  });
  const mutation = useMutation({
    mutationFn: (values: ActivityFormValues) => api<Activity>('/api/activities', {
      method: 'POST',
      body: JSON.stringify({
        ...values,
        dueDate: Number(values.dueDate),
        completed: false,
        createdAt: Date.now()
      })
    }),
    onSuccess: (newActivity: Activity) => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      form.reset();
      onOpenChange(false);
    }
  });
  const onSubmit = (data: FormData) => {
    const values: ActivityFormValues = {
      ...data,
      dueDate: Number(new Date(data.dueDate).getTime())
    };
    mutation.mutate(values);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Activity</DialogTitle>
          <DialogDescription>Create a task, call, meeting, or email follow-up.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activity Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Follow up with Acme Corp" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="call">📞 Call</SelectItem>
                        <SelectItem value="meeting">📅 Meeting</SelectItem>
                        <SelectItem value="email">📧 Email</SelectItem>
                        <SelectItem value="task">✅ Task</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter className="pt-4">
              <Button type="submit" disabled={mutation.isPending} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Activity
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}