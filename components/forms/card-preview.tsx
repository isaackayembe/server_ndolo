"use client";

import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import type { Carte } from "@/types/api";

interface LiveFormData {
  nom: string;
  post_nom: string;
  prenom: string;
  grade: string;
  matricule: string;
  fonction: string;
  date: string;
}

interface CardPreviewProps {
  form: LiveFormData;
  photoUrl: string | null;
  templateUrl: string | null;
  templateLoading: boolean;
  resultCard: Carte | null;
}

/**
 * Percentage-based positions relative to the card template image.
 * Adjust to match your actual blank card layout.
 */
const OVERLAY = {
  photo:     { rightPct: 0.06, topPct: 0.12, widthPct: 0.22 },
  fullName:  { leftPct: 0.07,  topPct: 0.48 },
  grade:     { leftPct: 0.07,  topPct: 0.59 },
  matricule: { leftPct: 0.07,  topPct: 0.68 },
  fonction:  { leftPct: 0.07,  topPct: 0.77 },
  date:      { leftPct: 0.07,  topPct: 0.86 },
} as const;

function formatDate(raw: string): string {
  if (!raw) return "";
  try {
    return new Date(raw).toLocaleDateString("fr-FR");
  } catch {
    return raw;
  }
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  templateImg: HTMLImageElement,
  photoImg: HTMLImageElement | null,
  form: LiveFormData,
) {
  // Draw template background
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(templateImg, 0, 0, W, H);

  // Draw profile photo
  if (photoImg) {
    const pw = W * OVERLAY.photo.widthPct;
    const ph = pw * (4 / 3); // portrait aspect 3:4
    const px = W - W * OVERLAY.photo.rightPct - pw;
    const py = H * OVERLAY.photo.topPct;
    ctx.drawImage(photoImg, px, py, pw, ph);
  }

  // Text layer
  ctx.fillStyle = "#0a1f5c";
  ctx.textBaseline = "top";

  const fullName = [form.nom, form.post_nom, form.prenom]
    .filter(Boolean)
    .join(" ")
    .toUpperCase();

  if (fullName) {
    ctx.font = `bold ${Math.round(W * 0.018)}px Arial, sans-serif`;
    ctx.fillText(
      fullName,
      W * OVERLAY.fullName.leftPct,
      H * OVERLAY.fullName.topPct,
      W * 0.55, // max width to avoid overflow
    );
  }

  const smallFont = `${Math.round(W * 0.015)}px Arial, sans-serif`;
  ctx.font = smallFont;

  if (form.grade) {
    ctx.fillText(form.grade, W * OVERLAY.grade.leftPct, H * OVERLAY.grade.topPct);
  }
  if (form.matricule) {
    ctx.fillText(form.matricule, W * OVERLAY.matricule.leftPct, H * OVERLAY.matricule.topPct);
  }
  if (form.fonction) {
    ctx.fillText(form.fonction, W * OVERLAY.fonction.leftPct, H * OVERLAY.fonction.topPct);
  }
  if (form.date) {
    ctx.font = `${Math.round(W * 0.014)}px Arial, sans-serif`;
    ctx.fillText(formatDate(form.date), W * OVERLAY.date.leftPct, H * OVERLAY.date.topPct);
  }
}

export function CardPreview({
  form,
  photoUrl,
  templateUrl,
  templateLoading,
  resultCard,
}: CardPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Cache the loaded template image to avoid re-fetching on every keystroke.
  // Only reloads when templateUrl changes (i.e. when grade changes).
  const templateImgCache = useRef<{ url: string; img: HTMLImageElement } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !templateUrl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;

    const renderWithTemplate = (tImg: HTMLImageElement) => {
      if (cancelled) return;

      canvas.width = tImg.naturalWidth;
      canvas.height = tImg.naturalHeight;
      const W = canvas.width;
      const H = canvas.height;

      if (photoUrl) {
        const pImg = new Image();
        pImg.onload = () => {
          if (!cancelled) drawCard(ctx, W, H, tImg, pImg, form);
        };
        pImg.onerror = () => {
          if (!cancelled) drawCard(ctx, W, H, tImg, null, form);
        };
        pImg.src = photoUrl;
      } else {
        drawCard(ctx, W, H, tImg, null, form);
      }
    };

    // Use cached template image if URL hasn't changed (avoids reload on every keystroke)
    if (templateImgCache.current?.url === templateUrl) {
      renderWithTemplate(templateImgCache.current.img);
      return () => { cancelled = true; };
    }

    // Load new template image
    const tImg = new Image();
    tImg.crossOrigin = "anonymous";
    tImg.onload = () => {
      if (cancelled) return;
      templateImgCache.current = { url: templateUrl, img: tImg };
      renderWithTemplate(tImg);
    };
    tImg.src = templateUrl;

    return () => { cancelled = true; };
  }, [templateUrl, form, photoUrl]);

  // ── After submission: show the server-generated card image ──────────────────
  if (resultCard?.image_url) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="space-y-3"
      >
        <img
          src={resultCard.image_url}
          alt="Carte generee"
          className="w-full rounded-lg border border-border/50"
          crossOrigin="anonymous"
        />
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-foreground">
            {resultCard.nom} {resultCard.post_nom} {resultCard.prenom}
          </p>
          <p className="text-xs text-muted-foreground">N&deg; {resultCard.numero}</p>
        </div>
      </motion.div>
    );
  }

  // ── Template loading ────────────────────────────────────────────────────────
  if (templateLoading) {
    return (
      <div className="flex aspect-[3/2] items-center justify-center rounded-lg border border-dashed border-border/50 bg-secondary/30">
        <p className="text-sm text-muted-foreground">Chargement du modele…</p>
      </div>
    );
  }

  // ── Canvas live preview ─────────────────────────────────────────────────────
  if (templateUrl) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="relative w-full overflow-hidden rounded-lg border border-border/50 select-none"
      >
        {/* Canvas fills the container width; height adjusts to the template's aspect ratio */}
        <canvas
          ref={canvasRef}
          className="block w-full"
        />
      </motion.div>
    );
  }

  // ── Fallback when template is not yet available ─────────────────────────────
  return (
    <div className="flex aspect-[3/2] items-center justify-center rounded-lg border border-dashed border-border/50 bg-secondary/30">
      <p className="text-center text-sm text-muted-foreground px-4">
        La carte apparaitra ici apres creation
      </p>
    </div>
  );
}
