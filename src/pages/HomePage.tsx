import React, { useState, useMemo, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PipelineBoard } from '@/components/crm/PipelineBoard';
import { AddDealDialog } from '@/components/crm/AddDealDialog';
import { DealDetailsSheet } from '@/components/crm/DealDetailsSheet';
import { Button } from '@/components/ui/button';
import { Plus, Filter, LayoutGrid, List, Search, Ghost } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Deal } from '@shared/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useStore } from '@/lib/store';
import { toast } from 'sonner';
export function HomePage() {
  const queryClient = useQueryClient();
  const [isAddDealOpen, setIsAddDealOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [filterText, setFilterText] = useState("");
  const columns = useStore((s) => s.columns);
  const { data: dealsData, isLoading } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api<{ items: Deal[] }>('/api/deals'),
  });
  const updateMutation = useMutation({
    mutationFn: (updates: Partial<Deal>) => api(`/api/deals/${selectedDeal?.id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      toast.success("Deal updated");
    }
  });
  const deleteMutation = useMutation({
    mutationFn: () => api(`/api/deals/${selectedDeal?.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setSelectedDeal(null);
      toast.success("Deal deleted");
    }
  });
  const deals = useMemo(() => {
    const rawDeals = dealsData?.items ?? [];
    if (!filterText.trim()) return rawDeals;
    const lowerFilter = filterText.toLowerCase();
    return rawDeals.filter(d =>
      d.title.toLowerCase().includes(lowerFilter)
    );
  }, [dealsData, filterText]);
  const totalValue = useMemo(() =>
    deals.reduce((sum, d) => sum + (d.value || 0), 0),
  [deals]);
  const handleOpenAddDeal = useCallback(() => setIsAddDealOpen(true), []);
  return (
    <AppLayout className="bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="flex flex-col h-screen overflow-hidden">
        <header className="bg-background border-b px-6 py-4 shrink-0 shadow-sm z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-foreground">Pipeline</h1>
              <div className="flex items-center bg-muted rounded-md p-1 border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('board')}
                  className={cn("h-7 px-3 transition-all", viewMode === 'board' ? "bg-background shadow-sm font-semibold" : "text-muted-foreground")}
                >
                  <LayoutGrid className="h-4 w-4 mr-2" />
                  Board
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={cn("h-7 px-3 transition-all", viewMode === 'list' ? "bg-background shadow-sm font-semibold" : "text-muted-foreground")}
                >
                  <List className="h-4 w-4 mr-2" />
                  List
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative hidden md:block">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  placeholder="Filter deals..."
                  className="pl-8 bg-muted border-none rounded-md h-9 text-sm w-48 focus:ring-1 ring-primary text-foreground transition-all focus:w-64"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" className="hidden sm:flex">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
              <Button
                onClick={handleOpenAddDeal}
                className="bg-green-600 hover:bg-green-700 text-white shadow-sm font-bold"
              >
                <Plus className="h-4 w-4 mr-2" />
                Deal
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Pipeline Value</span>
              <span className="text-foreground font-bold text-lg leading-tight">${totalValue.toLocaleString()}</span>
            </div>
            <Separator orientation="vertical" className="h-8" />
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">Total Deals</span>
              <span className="text-foreground font-bold text-lg leading-tight">{deals.length}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-hidden relative">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-50">
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-medium text-muted-foreground">Loading Pipeline...</p>
              </div>
            </div>
          ) : viewMode === 'board' ? (
            <PipelineBoard />
          ) : (
            <div className="p-6 overflow-auto h-full max-w-7xl mx-auto">
              <div className="rounded-xl border bg-card shadow-soft overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="w-[300px]">Deal Title</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deals.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">
                          <div className="flex flex-col items-center gap-2">
                            <Ghost className="h-10 w-10 opacity-20" />
                            <p>No deals found. Start building your pipeline!</p>
                            <Button variant="link" onClick={handleOpenAddDeal} className="mt-2">Create your first deal</Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      deals.map((deal) => (
                        <TableRow
                          key={deal.id}
                          className="cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => setSelectedDeal(deal)}
                        >
                          <TableCell className="font-semibold">{deal.title}</TableCell>
                          <TableCell className="text-green-600 font-bold font-mono">${deal.value.toLocaleString()}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-medium">
                              {columns.find(c => c.id === deal.stageId)?.title || deal.stageId}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={cn(
                              "font-bold uppercase tracking-wider text-[10px] px-2 py-0.5",
                              deal.status === 'won' ? "bg-green-100 text-green-700 border-green-200" :
                              deal.status === 'lost' ? "bg-red-100 text-red-700 border-red-200" : "bg-blue-50 text-blue-700 border-blue-100"
                            )} variant="secondary">
                              {deal.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground text-xs font-medium">
                            {new Date(deal.createdAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </main>
        <AddDealDialog open={isAddDealOpen} onOpenChange={setIsAddDealOpen} />
        {selectedDeal && (
          <DealDetailsSheet
            deal={selectedDeal}
            open={!!selectedDeal}
            onOpenChange={(open) => !open && setSelectedDeal(null)}
            onUpdateStatus={(status) => updateMutation.mutate({ status })}
            onDelete={() => deleteMutation.mutate()}
          />
        )}
      </div>
    </AppLayout>
  );
}