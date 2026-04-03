export interface NormalizedIngredient {
  name: string;
  normalizedName: string;
  quantity?: number;
  unit?: string;
  category?: string;
}

export type IngredientValue = string | NormalizedIngredient;

const FRACTION_PATTERN = /^(\d+)\/(\d+)$/;

function parseNumberToken(token: string): number | null {
  const trimmed = token.trim();
  const fractionMatch = trimmed.match(FRACTION_PATTERN);
  if (fractionMatch) {
    const numerator = Number(fractionMatch[1]);
    const denominator = Number(fractionMatch[2]);
    if (denominator === 0) {
      return null;
    }
    return numerator / denominator;
  }

  const parsed = Number(trimmed.replace(",", "."));
  return Number.isNaN(parsed) ? null : parsed;
}

export function normalizeIngredientName(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, " ");
}

export function parseIngredientFromText(value: string): NormalizedIngredient {
  const trimmed = value.trim();
  if (!trimmed) {
    return {
      name: "",
      normalizedName: "",
    };
  }

  const tokens = trimmed.split(/\s+/);
  const maybeQuantity = parseNumberToken(tokens[0] ?? "");

  if (tokens.length >= 3 && maybeQuantity !== null) {
    const unit = tokens[1];
    const name = tokens.slice(2).join(" ");
    return {
      name,
      normalizedName: normalizeIngredientName(name),
      quantity: maybeQuantity,
      unit,
    };
  }

  return {
    name: trimmed,
    normalizedName: normalizeIngredientName(trimmed),
  };
}

export function normalizeIngredient(value: IngredientValue): NormalizedIngredient {
  if (typeof value === "string") {
    return parseIngredientFromText(value);
  }

  return {
    name: value.name,
    normalizedName: value.normalizedName || normalizeIngredientName(value.name),
    quantity: value.quantity,
    unit: value.unit,
    category: value.category,
  };
}

export function ingredientDisplay(value: IngredientValue): string {
  if (typeof value === "string") {
    return value;
  }

  const quantityText = typeof value.quantity === "number" ? `${value.quantity} ` : "";
  const unitText = value.unit ? `${value.unit} ` : "";
  const base = `${quantityText}${unitText}${value.name}`.trim();

  return base || value.normalizedName;
}
