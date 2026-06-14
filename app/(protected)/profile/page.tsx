"use client";

import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { User, Shield, Hash } from "lucide-react";

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full max-w-lg rounded-xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">Profil non disponible</p>
      </div>
    );
  }

  const profileFields = Object.entries(user).filter(
    ([key]) => !["token"].includes(key)
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-foreground tracking-tight">
          Mon profil
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Informations de votre compte
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="max-w-lg"
      >
        <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
          {/* Header */}
          <div className="bg-primary/5 border-b border-border/50 p-6">
            <div className="flex items-center gap-4">
              <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 border border-primary/20">
                <User className="size-8 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  {user.matricule}
                </h2>
                <Badge
                  variant="secondary"
                  className="mt-1 bg-primary/10 text-primary border-primary/20"
                >
                  <Shield className="mr-1 size-3" />
                  {user.role || "Utilisateur"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="divide-y divide-border/50">
            {profileFields.map(([key, value]) => (
              <div
                key={key}
                className="flex items-center justify-between px-6 py-4"
              >
                <div className="flex items-center gap-2">
                  <Hash className="size-3.5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground capitalize">
                    {key.replace(/_/g, " ")}
                  </span>
                </div>
                <span className="text-sm font-medium text-foreground">
                  {typeof value === "string" || typeof value === "number"
                    ? String(value)
                    : "-"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
