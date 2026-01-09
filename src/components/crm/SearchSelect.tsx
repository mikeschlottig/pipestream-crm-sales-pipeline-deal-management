import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Check, ChevronsUpDown, Loader2, PlusCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { api } from '@/lib/api-client';
import { useDebounce } from 'react-use';
import { toast } from 'sonner';
interface SearchSelectProps {
  placeholder: string;
  searchUrl: string;
  createUrl: string;
  onValueChange: (value: string) => void;
  value?: string;
  createPayload?: (name: string) => any;
}
export function SearchSelect({
  placeholder,
  searchUrl,
  createUrl,
  onValueChange,
  value,
  createPayload
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [options, setOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useDebounce(() => {
    setDebouncedSearch(searchTerm);
  }, 300, [searchTerm]);
  const fetchOptions = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const data = await api<any[]>(`${searchUrl}?q=${encodeURIComponent(q)}`);
      // Use functional update to ensure we have the latest state and avoid duplicates
      setOptions(data || []);
    } catch (err) {
      console.error("SearchSelect Fetch Error:", err);
      toast.error("Failed to fetch matches");
    } finally {
      setLoading(false);
    }
  }, [searchUrl]);
  useEffect(() => {
    if (open) {
      fetchOptions(debouncedSearch);
    }
  }, [debouncedSearch, fetchOptions, open]);
  const handleCreate = async () => {
    if (!searchTerm.trim() || creating) return;
    setCreating(true);
    try {
      const payload = createPayload ? createPayload(searchTerm) : { name: searchTerm, email: `stub-${Date.now()}@temp.com` };
      const newEntity = await api<any>(createUrl, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      onValueChange(newEntity.id);
      setOpen(false);
      setSearchTerm("");
      toast.success(`Created "${searchTerm}"`);
    } catch (err) {
      console.error("SearchSelect Create Error:", err);
      toast.error("Failed to create record");
    } finally {
      setCreating(false);
    }
  };
  const selectedOption = options.find((opt) => opt.id === value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-secondary font-normal"
        >
          {selectedOption ? selectedOption.name : value ? `Linked: ${value}` : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command shouldFilter={false}>
          <div className="flex items-center border-b px-3">
            <CommandInput
              ref={inputRef}
              placeholder={`Search ${placeholder.toLowerCase()}...`}
              value={searchTerm}
              onValueChange={setSearchTerm}
              className="border-none focus:ring-0"
            />
            {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground ml-2" />}
          </div>
          <CommandList className="max-h-[300px] overflow-y-auto">
            {!loading && options.length === 0 && searchTerm.trim().length > 0 && (
              <CommandEmpty className="p-0">
                <button
                  onClick={handleCreate}
                  disabled={creating}
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm hover:bg-accent hover:text-accent-foreground disabled:opacity-50 transition-colors"
                >
                  {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4 text-primary" />}
                  <span className="truncate">Create "{searchTerm}"</span>
                </button>
              </CommandEmpty>
            )}
            {!loading && options.length === 0 && searchTerm.trim().length === 0 && (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Type to search...
              </div>
            )}
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.id}
                  value={option.id}
                  onSelect={() => {
                    onValueChange(option.id === value ? "" : option.id);
                    setOpen(false);
                  }}
                  className="cursor-pointer"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === option.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span className="truncate">{option.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}