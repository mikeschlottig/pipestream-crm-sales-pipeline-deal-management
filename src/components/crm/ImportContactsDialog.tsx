import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Loader2, Upload, FileDown, CheckCircle2, AlertTriangle } from "lucide-react";
import Papa from 'papaparse';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
interface ImportContactsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function ImportContactsDialog({ open, onOpenChange }: ImportContactsDialogProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data.length > 0) {
          setData(results.data);
          setStep(2);
        } else {
          toast.error("CSV file is empty");
        }
      },
      error: (error) => {
        toast.error(`Error parsing CSV: ${error.message}`);
      }
    });
  };
  const handleImport = async () => {
    setLoading(true);
    try {
      await api('/api/contacts/bulk', {
        method: 'POST',
        body: JSON.stringify({ contacts: data })
      });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success(`Successfully imported ${data.length} contacts`);
      onOpenChange(false);
      reset();
    } catch (error) {
      toast.error("Failed to import contacts");
    } finally {
      setLoading(false);
    }
  };
  const reset = () => {
    setStep(1);
    setData([]);
  };
  const downloadTemplate = () => {
    const csvContent = "name,email,phone,orgId\nJohn Doe,john@acme.com,+15551234,org-1\nJane Smith,jane@globex.com,,org-2";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "pipestream_contacts_template.csv";
    a.click();
  };
  return (
    <Dialog open={open} onOpenChange={(o) => { if(!o) reset(); onOpenChange(o); }}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Import Contacts</DialogTitle>
          <DialogDescription>Bulk upload your leads and customers from a CSV file.</DialogDescription>
        </DialogHeader>
        {step === 1 ? (
          <div className="py-12 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-4 bg-muted/20">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Upload className="h-6 w-6" />
            </div>
            <div className="text-center">
              <p className="font-semibold">Drop your CSV here</p>
              <p className="text-sm text-muted-foreground">Only .csv files are supported</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={downloadTemplate}>
                <FileDown className="h-4 w-4 mr-2" /> Template
              </Button>
              <div className="relative">
                <Input
                  type="file"
                  accept=".csv"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={handleFileUpload}
                />
                <Button>Select File</Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Previewing {data.length} records</p>
              <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="text-xs">
                Change File
              </Button>
            </div>
            <div className="border rounded-md max-h-80 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Org ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.slice(0, 50).map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{row.name || row.Name}</TableCell>
                      <TableCell>{row.email || row.Email}</TableCell>
                      <TableCell>{row.phone || row.Phone}</TableCell>
                      <TableCell>{row.orgId || row.OrgID}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {data.length > 50 && (
              <p className="text-xs text-muted-foreground text-center">...and {data.length - 50} more records</p>
            )}
            <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded-lg flex gap-3 border border-blue-100 dark:border-blue-900">
              <AlertTriangle className="h-5 w-5 text-blue-600 shrink-0" />
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Ensure column headers match exactly: <b>name, email, phone, orgId</b>. Empty rows will be skipped.
              </p>
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          {step === 2 && (
            <Button onClick={handleImport} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
              Import {data.length} Contacts
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}