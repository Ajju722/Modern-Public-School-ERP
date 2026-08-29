import React from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export interface FilterOption {
  label: string;
  value: string;
}

export interface SearchFilterProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: {
    name: string;
    options: FilterOption[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  }[];
}

export function SearchFilter({
  searchPlaceholder = "Search...",
  searchValue,
  onSearchChange,
  filters = []
}: SearchFilterProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 border rounded-lg shadow-sm">
      <div className="relative w-full sm:max-w-md flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 w-full bg-background"
        />
      </div>
      
      {filters.length > 0 && (
        <div className="flex w-full sm:w-auto items-center gap-3">
          <Filter className="h-4 w-4 text-muted-foreground hidden sm:block" />
          {filters.map((filter, index) => (
            <Select 
              key={index} 
              value={filter.value} 
              onChange={(e) => filter.onChange(e.target.value)}
              className="w-full sm:w-[150px]"
            >
              {filter.placeholder && (
                <option value="">{filter.placeholder}</option>
              )}
              {filter.options.map((opt, i) => (
                <option key={i} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          ))}
        </div>
      )}
    </div>
  );
}
