import type { Category } from "@/lib/types";

export const CATEGORY_STYLE: Record<Category, { emoji: string; className: string }> = {
  general: { emoji: "🌍", className: "cat-general" },
  science: { emoji: "🔬", className: "cat-science" },
  history: { emoji: "📜", className: "cat-history" },
  sports: { emoji: "⚽", className: "cat-sports" },
  entertainment: { emoji: "🎬", className: "cat-entertainment" },
};
