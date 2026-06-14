"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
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
import { ActivityTable } from "@/components/tables/activity-table";
import { getActivities } from "@/lib/api";
import type { Activity, ActivityFilters } from "@/types/api";

const defaultFilters: ActivityFilters = {
  action: "",
  matricule: "",
  numero: "",
  page: 1,
};

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filters, setFilters] = useState<ActivityFilters>(defaultFilters);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getActivities(filters);
      setActivities(Array.isArray(data) ? data : (data.results ?? []));
      setTotal(Array.isArray(data) ? data.length : (data.count ?? 0));
    } catch {
      // handled by global 401
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const updateFilter = (key: keyof ActivityFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          {"Journal d'activites"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Historique des actions effectuees sur le systeme
        </p>
      </motion.div>

      {/* Filters */}
      <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Select
            value={filters.action || "all"}
            onValueChange={(v) => updateFilter("action", v === "all" ? "" : v)}
          >
            <SelectTrigger className="w-full lg:w-44 h-9 bg-input/50 border-border/50 text-foreground">
              <SelectValue placeholder="Action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les actions</SelectItem>
              <SelectItem value="CREATE">CREATE</SelectItem>
              <SelectItem value="UPDATE">UPDATE</SelectItem>
              <SelectItem value="DELETE">DELETE</SelectItem>
            </SelectContent>
          </Select>

          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Matricule utilisateur"
              value={filters.matricule || ""}
              onChange={(e) => updateFilter("matricule", e.target.value)}
              className="h-9 pl-9 bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
            />
          </div>

          <Input
            placeholder="Numero carte"
            value={filters.numero || ""}
            onChange={(e) => updateFilter("numero", e.target.value)}
            className="h-9 w-full lg:w-40 bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFilters(defaultFilters)}
            className="text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1.5 size-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Table */}
      <ActivityTable
        activities={activities}
        loading={loading}
        total={total}
        page={filters.page || 1}
        onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
      />
    </div>
  );
}
