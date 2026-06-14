"use client";

import { useState, useEffect, use } from "react";
import { motion } from "framer-motion";
import { CardForm } from "@/components/forms/card-form";
import { getCarte, updateCarte } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import type { Carte } from "@/types/api";

export default function EditCartePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [carte, setCarte] = useState<Carte | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCarte() {
      try {
        const data = await getCarte(id);
        setCarte(data);
      } catch {
        toast.error("Erreur lors du chargement de la carte");
      } finally {
        setLoading(false);
      }
    }
    fetchCarte();
  }, [id]);

  const handleUpdate = async (formData: FormData) => {
    const result = await updateCarte(id, formData);
    setCarte(result);
    toast.success("Carte mise a jour avec succes !");
    return result;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <Skeleton className="h-96 rounded-xl" />
          </div>
          <div className="lg:col-span-2">
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!carte) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Carte non trouvee</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Modifier la carte
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Carte N&deg; {carte.numero} - {carte.nom} {carte.prenom}
        </p>
      </motion.div>

      <CardForm
        initialData={carte}
        onSubmit={handleUpdate}
        submitLabel="Enregistrer les modifications"
      />
    </div>
  );
}
