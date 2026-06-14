"use client";

import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CarteFilters, Grade } from "@/types/api";

interface FiltersBarProps {
  filters: CarteFilters;
  grades: Grade[];
  onFilterChange: (filters: CarteFilters) => void;
  onReset: () => void;
}

export function FiltersBar({
  filters,
  grades,
  onFilterChange,
  onReset,
}: FiltersBarProps) {
  const updateFilter = (key: keyof CarteFilters, value: string) => {
    onFilterChange({ ...filters, [key]: value, page: 1 });
  };

  return (
    <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={filters.search || ""}
            onChange={(e) => updateFilter("search", e.target.value)}
            className="h-9 pl-9 bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
          />
        </div>

        {/* Grade select */}
        <Select
          value={filters.grade || "all"}
          onValueChange={(v) => updateFilter("grade", v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-full lg:w-44 h-9 bg-input/50 border-border/50 text-foreground">
            <SelectValue placeholder="Grade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les grades</SelectItem>
            {grades.map((g) => (
              <SelectItem key={g.id} value={g.nom}>
                {g.nom}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Matricule */}
        <Input
          placeholder="Matricule"
          value={filters.matricule || ""}
          onChange={(e) => updateFilter("matricule", e.target.value)}
          className="h-9 w-full lg:w-36 bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
        />

        {/* Numero */}
        <Input
          placeholder="Numero"
          value={filters.numero || ""}
          onChange={(e) => updateFilter("numero", e.target.value)}
          className="h-9 w-full lg:w-36 bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
        />

        {/* Date */}
        <Input
          type="date"
          value={filters.date || ""}
          onChange={(e) => updateFilter("date", e.target.value)}
          className="h-9 w-full lg:w-40 bg-input/50 border-border/50 text-foreground"
        />

        {/* Reset */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="mr-1.5 size-3.5" />
          Reset
        </Button>
      </div>
    </div>
  );
}
