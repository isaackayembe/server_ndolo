"use client";

import { motion } from "framer-motion";
import { CreditCard, CalendarDays, CalendarClock, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { CarteStats } from "@/types/api";

interface StatsCardsProps {
  stats: CarteStats | null;
  loading: boolean;
}

const statItems = [
  {
    key: "total_cartes",
    label: "Total cartes",
    icon: CreditCard,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    key: "cartes_today",
    label: "Aujourd'hui",
    icon: CalendarDays,
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    key: "cartes_this_week",
    label: "Cette semaine",
    icon: CalendarClock,
    color: "text-warning",
    bg: "bg-warning/10",
  },
  {
    key: "cartes_this_month",
    label: "Ce mois",
    icon: Calendar,
    color: "text-chart-5",
    bg: "bg-chart-5/10",
  },
];

export function StatsCards({ stats, loading }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statItems.map((item, index) => (
        <motion.div
          key={item.key}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
        >
          <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">{item.label}</p>
                {loading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-3xl font-bold text-foreground tracking-tight">
                    {stats?.[item.key] ?? 0}
                  </p>
                )}
              </div>
              <div className={`rounded-lg p-2.5 ${item.bg}`}>
                <item.icon className={`size-5 ${item.color}`} />
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
