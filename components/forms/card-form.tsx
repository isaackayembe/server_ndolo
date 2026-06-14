"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Loader2, Upload, Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getGrades, getCarteTemplateUrl } from "@/lib/api";
import { ApiError } from "@/lib/api";
import type { Grade, Carte, APIError } from "@/types/api";
import { CardPreview } from "./card-preview";

interface CardFormProps {
  initialData?: Carte;
  onSubmit: (formData: FormData) => Promise<Carte>;
  submitLabel: string;
}

export function CardForm({ initialData, onSubmit, submitLabel }: CardFormProps) {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [gradesLoading, setGradesLoading] = useState(true);
  const [gradesError, setGradesError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<APIError>({});
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [resultCard, setResultCard] = useState<Carte | null>(null);
  const [templateUrl, setTemplateUrl] = useState<string | null>(null);
  const [templateLoading, setTemplateLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Tracks the current blob URL so we can revoke it when a new one is fetched
  const templateBlobRef = useRef<string | null>(null);

  const [form, setForm] = useState({
    nom: initialData?.nom || "",
    post_nom: initialData?.post_nom || "",
    prenom: initialData?.prenom || "",
    grade: initialData?.grade || "",
    matricule: initialData?.matricule || "",
    fonction: initialData?.fonction || "",
    date: initialData?.date || "",
  });
  const [profilFile, setProfilFile] = useState<File | null>(null);

  // ── Load grades ─────────────────────────────────────────────────────────────
  const loadGrades = () => {
    setGradesLoading(true);
    setGradesError(false);
    getGrades()
      .then((data) => {
        setGrades(data);
        setGradesLoading(false);
      })
      .catch(() => {
        setGradesError(true);
        setGradesLoading(false);
      });
  };

  useEffect(() => {
    loadGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Load / reload template when grade changes ───────────────────────────────
  // Passes ?grade=... so the backend returns the right template image.
  // Also runs on mount (form.grade is "" initially → default template).
  useEffect(() => {
    let active = true;
    setTemplateLoading(true);

    getCarteTemplateUrl(form.grade || undefined).then((url) => {
      if (!active) return;
      // Revoke the previous blob URL to free memory
      if (templateBlobRef.current) {
        URL.revokeObjectURL(templateBlobRef.current);
        templateBlobRef.current = null;
      }
      if (url?.startsWith("blob:")) templateBlobRef.current = url;
      setTemplateUrl(url);
    }).finally(() => {
      if (active) setTemplateLoading(false);
    });

    return () => { active = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.grade]);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (templateBlobRef.current) URL.revokeObjectURL(templateBlobRef.current);
    };
  }, []);

  // ── Initialise photo preview for edit mode ──────────────────────────────────
  useEffect(() => {
    if (initialData?.profil_url) {
      setPhotoUrl(initialData.profil_url);
    }
  }, [initialData]);

  // ── File input handlers ─────────────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilFile(file);
      setPhotoUrl(URL.createObjectURL(file));
    }
  };

  const removeFile = () => {
    setProfilFile(null);
    setPhotoUrl(initialData?.profil_url || null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setResultCard(null);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });
    if (profilFile) formData.append("profil", profilFile);

    try {
      const result = await onSubmit(formData);
      setResultCard(result);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.errors);
      } else {
        setErrors({ detail: "Une erreur est survenue" });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({
      nom: "",
      post_nom: "",
      prenom: "",
      grade: "",
      matricule: "",
      fonction: "",
      date: "",
    });
    setProfilFile(null);
    setPhotoUrl(null);
    setResultCard(null);
    setErrors({});
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getFieldError = (field: string): string | null => {
    const error = errors[field];
    if (!error) return null;
    return Array.isArray(error) ? error[0] : error;
  };

  const updateField = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      {/* ── Form ─────────────────────────────────────────────────────────────── */}
      <div className="lg:col-span-3">
        <div className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-6">
          {getFieldError("detail") && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {getFieldError("detail")}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Nom */}
              <div className="space-y-2">
                <Label htmlFor="nom" className="text-foreground">Nom</Label>
                <Input
                  id="nom"
                  value={form.nom}
                  onChange={(e) => updateField("nom", e.target.value)}
                  className="bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                  placeholder="Nom"
                  required
                />
                {getFieldError("nom") && (
                  <p className="text-xs text-destructive">{getFieldError("nom")}</p>
                )}
              </div>

              {/* Post-nom */}
              <div className="space-y-2">
                <Label htmlFor="post_nom" className="text-foreground">Post-nom</Label>
                <Input
                  id="post_nom"
                  value={form.post_nom}
                  onChange={(e) => updateField("post_nom", e.target.value)}
                  className="bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                  placeholder="Post-nom"
                  required
                />
                {getFieldError("post_nom") && (
                  <p className="text-xs text-destructive">{getFieldError("post_nom")}</p>
                )}
              </div>

              {/* Prenom */}
              <div className="space-y-2">
                <Label htmlFor="prenom" className="text-foreground">Prenom</Label>
                <Input
                  id="prenom"
                  value={form.prenom}
                  onChange={(e) => updateField("prenom", e.target.value)}
                  className="bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                  placeholder="Prenom"
                  required
                />
                {getFieldError("prenom") && (
                  <p className="text-xs text-destructive">{getFieldError("prenom")}</p>
                )}
              </div>

              {/* Grade */}
              <div className="space-y-2">
                <Label htmlFor="grade" className="text-foreground">Grade</Label>
                {gradesError ? (
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-destructive flex-1">
                      Impossible de charger les grades.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={loadGrades}
                      className="h-7 text-xs border-border/50"
                    >
                      Reessayer
                    </Button>
                  </div>
                ) : (
                  <Select
                    value={form.grade}
                    onValueChange={(v) => updateField("grade", v)}
                    disabled={gradesLoading}
                  >
                    <SelectTrigger className="bg-input/50 border-border/50 text-foreground w-full">
                      <SelectValue
                        placeholder={
                          gradesLoading ? "Chargement..." : "Selectionner un grade"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {grades.map((g) => (
                        <SelectItem key={g.id} value={String(g.nom)}>
                          {g.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {getFieldError("grade") && (
                  <p className="text-xs text-destructive">{getFieldError("grade")}</p>
                )}
              </div>

              {/* Matricule */}
              <div className="space-y-2">
                <Label htmlFor="matricule" className="text-foreground">Matricule</Label>
                <Input
                  id="matricule"
                  value={form.matricule}
                  onChange={(e) => updateField("matricule", e.target.value)}
                  className="bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                  placeholder="Matricule"
                  required
                />
                {getFieldError("matricule") && (
                  <p className="text-xs text-destructive">{getFieldError("matricule")}</p>
                )}
              </div>

              {/* Fonction */}
              <div className="space-y-2">
                <Label htmlFor="fonction" className="text-foreground">Fonction</Label>
                <Input
                  id="fonction"
                  value={form.fonction}
                  onChange={(e) => updateField("fonction", e.target.value)}
                  className="bg-input/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                  placeholder="Fonction"
                  required
                />
                {getFieldError("fonction") && (
                  <p className="text-xs text-destructive">{getFieldError("fonction")}</p>
                )}
              </div>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="date" className="text-foreground">Date</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => updateField("date", e.target.value)}
                className="bg-input/50 border-border/50 text-foreground w-full sm:w-auto"
                required
              />
              {getFieldError("date") && (
                <p className="text-xs text-destructive">{getFieldError("date")}</p>
              )}
            </div>

            {/* Photo upload */}
            <div className="space-y-2">
              <Label className="text-foreground">Photo de profil</Label>
              <div className="flex items-center gap-4">
                {photoUrl && (
                  <div className="relative">
                    <img
                      src={photoUrl}
                      alt="Preview"
                      className="size-20 rounded-lg object-cover border border-border/50"
                      crossOrigin="anonymous"
                    />
                    <button
                      type="button"
                      onClick={removeFile}
                      className="absolute -top-2 -right-2 rounded-full bg-destructive p-1 text-destructive-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-border/50 text-foreground"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-1.5 size-4" />
                    Choisir
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-border/50 text-foreground"
                    onClick={() => {
                      if (fileInputRef.current) {
                        fileInputRef.current.setAttribute("capture", "user");
                        fileInputRef.current.click();
                        fileInputRef.current.removeAttribute("capture");
                      }
                    }}
                  >
                    <Camera className="mr-1.5 size-4" />
                    Camera
                  </Button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>
              {getFieldError("profil") && (
                <p className="text-xs text-destructive">{getFieldError("profil")}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={loading} className="font-medium">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    Enregistrement...
                  </span>
                ) : (
                  submitLabel
                )}
              </Button>
              {!initialData && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleReset}
                  className="text-muted-foreground"
                >
                  Reinitialiser
                </Button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* ── Live card preview ─────────────────────────────────────────────────── */}
      <div className="lg:col-span-2">
        <div className="sticky top-24 rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-6">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Apercu
          </h3>
          <CardPreview
            form={form}
            photoUrl={photoUrl}
            templateUrl={templateUrl}
            templateLoading={templateLoading}
            resultCard={resultCard}
          />
          {templateUrl && !resultCard && (
            <p className="mt-2 text-xs text-muted-foreground text-center">
              Apercu en temps reel — la carte finale sera generee par le serveur
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
