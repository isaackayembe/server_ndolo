"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { FiltersBar } from "@/components/dashboard/filters-bar";
import { CardsTable } from "@/components/dashboard/cards-table";
import { getCarteStats, getCartes, getGrades } from "@/lib/api";
import type { Carte, CarteStats, Grade, CarteFilters } from "@/types/api";

const defaultFilters: CarteFilters = {
  grade: "",
  matricule: "",
  numero: "",
  date: "",
  search: "",
  page: 1,
};

export default function DashboardPage() {
  const [stats, setStats] = useState<CarteStats | null>(null);
  const [cartes, setCartes] = useState<Carte[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [filters, setFilters] = useState<CarteFilters>(defaultFilters);
  const [total, setTotal] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingCartes, setLoadingCartes] = useState(true);

  useEffect(() => {
    async function fetchInitial() {
      try {
        const [statsData, gradesData] = await Promise.all([
          getCarteStats(),
          getGrades(),
        ]);
        setStats(statsData);
        setGrades(gradesData);
      } catch {
        // handled by global 401
      } finally {
        setLoadingStats(false);
      }
    }
    fetchInitial();
  }, []);

  const fetchCartes = useCallback(async () => {
    setLoadingCartes(true);
    try {
      const data = await getCartes(filters);
      setCartes(Array.isArray(data) ? data : (data.results ?? []));
      setTotal(Array.isArray(data) ? data.length : (data.count ?? 0));
    } catch {
      // handled by global 401
    } finally {
      setLoadingCartes(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCartes();
  }, [fetchCartes]);

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Vue d{"'"}ensemble de la gestion des cartes
        </p>
      </motion.div>

      {/* Stats */}
      <StatsCards stats={stats} loading={loadingStats} />

      {/* Filters */}
      <FiltersBar
        filters={filters}
        grades={grades}
        onFilterChange={setFilters}
        onReset={() => setFilters(defaultFilters)}
      />

      {/* Table */}
      <CardsTable
        cartes={cartes}
        loading={loadingCartes}
        total={total}
        page={filters.page || 1}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
