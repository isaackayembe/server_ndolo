"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Pencil, ChevronLeft, ChevronRight } from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Carte } from "@/types/api";

interface CardsTableProps {
  cartes: Carte[];
  loading: boolean;
  total: number;
  page: number;
  onPageChange: (page: number) => void;
}

export function CardsTable({
  cartes,
  loading,
  total,
  page,
  onPageChange,
}: CardsTableProps) {
  const pageSize = 10;
  const totalPages = Math.ceil(total / pageSize);

  if (loading) {
    return (
      <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
        <div className="p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="size-10 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!cartes || cartes.length === 0) {
    return (
      <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-12 text-center">
        <p className="text-muted-foreground">Aucune carte trouvee</p>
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
              <TableHead className="text-muted-foreground font-medium">ID</TableHead>
              <TableHead className="text-muted-foreground font-medium">Numero</TableHead>
              <TableHead className="text-muted-foreground font-medium">Nom complet</TableHead>
              <TableHead className="text-muted-foreground font-medium">Grade</TableHead>
              <TableHead className="text-muted-foreground font-medium">Matricule</TableHead>
              <TableHead className="text-muted-foreground font-medium">Fonction</TableHead>
              <TableHead className="text-muted-foreground font-medium">Date</TableHead>
              <TableHead className="text-muted-foreground font-medium">Photo</TableHead>
              <TableHead className="text-muted-foreground font-medium text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cartes.map((carte, index) => (
              <motion.tr
                key={carte.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="border-border/50 hover:bg-secondary/50 transition-colors"
              >
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {carte.id}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="font-mono text-xs">
                    {carte.numero}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  {carte.nom} {carte.post_nom} {carte.prenom}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {carte.grade}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {carte.matricule}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {carte.fonction}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {carte.date}
                </TableCell>
                <TableCell>
                  <Avatar className="size-8">
                    <AvatarImage
                      src={carte.profil_url || carte.image_url}
                      alt={`${carte.nom} ${carte.prenom}`}
                    />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {carte.nom?.[0]}
                      {carte.prenom?.[0]}
                    </AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="size-8 text-muted-foreground hover:text-primary"
                    >
                      <Link href={`/cartes/${carte.id}`}>
                        <Eye className="size-4" />
                        <span className="sr-only">Voir</span>
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      asChild
                      className="size-8 text-muted-foreground hover:text-primary"
                    >
                      <Link href={`/cartes/${carte.id}`}>
                        <Pencil className="size-4" />
                        <span className="sr-only">Modifier</span>
                      </Link>
                    </Button>
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border/50 px-4 py-3">
          <p className="text-sm text-muted-foreground">
            {total} resultat{total > 1 ? "s" : ""} - Page {page} / {totalPages}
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
