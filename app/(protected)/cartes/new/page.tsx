"use client";

import { motion } from "framer-motion";
import { CardForm } from "@/components/forms/card-form";
import { createCarte } from "@/lib/api";
import { toast } from "sonner";

export default function NewCartePage() {
  const handleCreate = async (formData: FormData) => {
    const result = await createCarte(formData);
    toast.success("Carte creee avec succes !");
    return result;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Nouvelle carte
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Creer une nouvelle carte professionnelle
        </p>
      </motion.div>

      <CardForm onSubmit={handleCreate} submitLabel="Creer la carte" />
    </div>
  );
}
