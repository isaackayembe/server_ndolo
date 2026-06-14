"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Activity } from "@/types/api";
import { cn } from "@/lib/utils";

interface ActivityTableProps {
  activities: Activity[];
  loading: boolean;
  total: number;
  page: number;
  onPageChange: (page: number) => void;
}

function getActionBadge(action: string) {
  const upper = action.toUpperCase();
  if (upper === "CREATE")
    return { className: "bg-success/10 text-success border-success/20", label: "CREATE" };
  if (upper === "UPDATE")
    return { className: "bg-warning/10 text-warning border-warning/20", label: "UPDATE" };
  if (upper === "DELETE")
    return {
      className: "bg-destructive/10 text-destructive border-destructive/20",
      label: "DELETE",
    };
  return { className: "bg-secondary text-secondary-foreground", label: action };
}

export function ActivityTable({
  activities,
  loading,
  total,
  page,
  onPageChange,
}: ActivityTableProps) {
  const pageSize = 10;
  const totalPages = Math.ceil(total / pageSize);

  if (loading) {
    return (
      <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (!activities || activities.length === 0) {
    return (
      <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-12 text-center">
        <p className="text-muted-foreground">Aucune activite trouvee</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden"
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-muted-foreground font-medium">Action</TableHead>
              <TableHead className="text-muted-foreground font-medium">Details</TableHead>
              <TableHead className="text-muted-foreground font-medium">Utilisateur</TableHead>
              <TableHead className="text-muted-foreground font-medium">{"Carte N\u00B0"}</TableHead>
              <TableHead className="text-muted-foreground font-medium">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.map((activity, index) => {
              const badge = getActionBadge(activity.action);
              return (
                <motion.tr
                  key={activity.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="border-border/50 hover:bg-secondary/50 transition-colors"
                >
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn("text-xs font-medium", badge.className)}
                    >
                      {badge.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-sm text-foreground">
                    {activity.details}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {activity.user_matricule}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {activity.carte_numero}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {new Date(activity.created_at).toLocaleString("fr-FR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </TableCell>
                </motion.tr>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border/50 px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {total} {"resultat"}{total > 1 ? "s" : ""} - Page {page} / {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="size-4" />
              <span className="sr-only">Page precedente</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight className="size-4" />
              <span className="sr-only">Page suivante</span>
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
