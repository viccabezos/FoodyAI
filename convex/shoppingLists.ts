import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { normalizeIngredient } from "../lib/mealIngredients";
import { requireOwnedMealPlan } from './auth';

type MealType = "breakfast" | "lunch" | "dinner" | "snacks";

type ShoppingItem = {
  name: string;
  normalizedName: string;
  quantity?: number;
  unit?: string;
  category?: string;
};

type ExportFormat = "plain_text" | "markdown" | "printable";

type AggregateItem = {
  name: string;
  normalizedName: string;
  quantity: number;
  unit?: string;
  category: string;
};

const CATEGORY_RULES: Array<{ category: string; keywords: string[] }> = [
  { category: "produce", keywords: ["lettuce", "spinach", "kale", "broccoli", "carrot", "onion", "tomato", "pepper", "cucumber", "avocado", "potato", "garlic", "ginger", "apple", "banana", "berries", "lemon", "lime"] },
  { category: "protein", keywords: ["chicken", "beef", "pork", "turkey", "fish", "salmon", "tuna", "egg", "tofu", "beans", "lentils", "chickpeas"] },
  { category: "dairy", keywords: ["milk", "cheese", "yogurt", "butter", "cream"] },
  { category: "grains", keywords: ["rice", "pasta", "bread", "oats", "flour", "quinoa", "tortilla"] },
  { category: "pantry", keywords: ["oil", "olive oil", "vinegar", "salt", "pepper", "spice", "paprika", "cumin", "sauce", "soy", "sugar", "honey", "broth", "stock"] },
  { category: "frozen", keywords: ["frozen"] },
];

function normalizeUnit(unit?: string): string | undefined {
  if (!unit) {
    return undefined;
  }

  return unit.toLowerCase().trim().replace(/\.+$/, "");
}

function formatQuantity(quantity?: number): string {
  if (typeof quantity !== "number") {
    return "";
  }

  return Number.isInteger(quantity) ? `${quantity}` : `${quantity.toFixed(2).replace(/\.00$/, "")}`;
}

function formatShoppingItem(item: ShoppingItem): string {
  const quantity = formatQuantity(item.quantity);
  const unit = item.unit ? `${item.unit} ` : "";
  const prefix = quantity ? `${quantity} ` : "";
  return `${prefix}${unit}${item.name}`.trim();
}

function groupItemsByCategory(items: ShoppingItem[]): Array<{ category: string; items: ShoppingItem[] }> {
  const grouped = new Map<string, ShoppingItem[]>();

  for (const item of items) {
    const category = item.category || "other";
    const current = grouped.get(category) ?? [];
    current.push(item);
    grouped.set(category, current);
  }

  return Array.from(grouped.entries())
    .map(([category, categoryItems]) => ({
      category,
      items: categoryItems,
    }))
    .sort((a, b) => a.category.localeCompare(b.category));
}

function toTitleCase(value: string): string {
  return value
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildPlainTextExport(items: ShoppingItem[]): string {
  const grouped = groupItemsByCategory(items);
  return grouped
    .map((group) => {
      const lines = group.items.map((item) => `- ${formatShoppingItem(item)}`);
      return `${toTitleCase(group.category)}\n${lines.join("\n")}`;
    })
    .join("\n\n");
}

function buildMarkdownExport(items: ShoppingItem[]): string {
  const grouped = groupItemsByCategory(items);
  return grouped
    .map((group) => {
      const lines = group.items.map((item) => `- [ ] ${formatShoppingItem(item)}`);
      return `## ${toTitleCase(group.category)}\n${lines.join("\n")}`;
    })
    .join("\n\n");
}

function buildPrintableExport(items: ShoppingItem[]): string {
  const grouped = groupItemsByCategory(items);
  const sections = grouped
    .map((group) => {
      const listItems = group.items
        .map((item) => `<li><label><input type=\"checkbox\" /> ${formatShoppingItem(item)}</label></li>`)
        .join("");
      return `<section><h2>${toTitleCase(group.category)}</h2><ul>${listItems}</ul></section>`;
    })
    .join("");

  return [
    "<!doctype html>",
    "<html>",
    "<head>",
    "<meta charset=\"utf-8\" />",
    "<title>Shopping List</title>",
    "<style>",
    "body{font-family:Arial,sans-serif;max-width:800px;margin:20px auto;padding:0 16px;color:#111}",
    "h1{font-size:24px;margin-bottom:12px}",
    "h2{font-size:18px;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid #ddd}",
    "ul{list-style:none;padding:0;margin:0}",
    "li{margin:6px 0;font-size:14px}",
    "label{display:flex;gap:8px;align-items:center}",
    "@media print{body{margin:0;max-width:none}}",
    "</style>",
    "</head>",
    "<body>",
    "<h1>Shopping List</h1>",
    sections,
    "</body>",
    "</html>",
  ].join("");
}

function buildExportPayload(items: ShoppingItem[], format: ExportFormat): { format: ExportFormat; content: string } {
  if (format === "plain_text") {
    return {
      format,
      content: buildPlainTextExport(items),
    };
  }

  if (format === "markdown") {
    return {
      format,
      content: buildMarkdownExport(items),
    };
  }

  return {
    format,
    content: buildPrintableExport(items),
  };
}

function resolveCategory(name: string, explicitCategory?: string): string {
  if (explicitCategory && explicitCategory.trim()) {
    return explicitCategory.trim().toLowerCase();
  }

  const normalized = name.toLowerCase();
  const matched = CATEGORY_RULES.find((rule) =>
    rule.keywords.some((keyword) => normalized.includes(keyword))
  );

  return matched?.category ?? "other";
}

function getMealParticipantCount(persons: Array<Doc<"persons">>, mealType: string): number {
  const typedMeal = mealType as MealType;
  const count = persons.filter((person) => person.mealsConfig[typedMeal]).length;
  if (count > 0) {
    return count;
  }

  return persons.length > 0 ? persons.length : 1;
}

function buildShoppingItems(mealPlan: Doc<"mealPlans">, persons: Array<Doc<"persons">>): ShoppingItem[] {
  const aggregated = new Map<string, AggregateItem>();

  for (const day of mealPlan.days) {
    for (const meal of day.meals) {
      const participantCount = getMealParticipantCount(persons, meal.type);

      for (const ingredient of meal.ingredients) {
        const normalized = normalizeIngredient(ingredient);
        if (!normalized.normalizedName) {
          continue;
        }

        const unit = normalizeUnit(normalized.unit);
        const category = resolveCategory(normalized.name || normalized.normalizedName, normalized.category);
        const quantityBase = normalized.quantity ?? 1;
        const quantity = quantityBase * participantCount;
        const key = `${normalized.normalizedName}::${unit ?? ""}`;

        const existing = aggregated.get(key);
        if (existing) {
          existing.quantity += quantity;
          if (!existing.category && category) {
            existing.category = category;
          }
          continue;
        }

        aggregated.set(key, {
          name: normalized.name || normalized.normalizedName,
          normalizedName: normalized.normalizedName,
          quantity,
          unit,
          category,
        });
      }
    }
  }

  return Array.from(aggregated.values())
    .sort((a, b) => {
      if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
      }
      return a.normalizedName.localeCompare(b.normalizedName);
    })
    .map((item) => ({
      name: item.name,
      normalizedName: item.normalizedName,
      quantity: Number(item.quantity.toFixed(2)),
      unit: item.unit,
      category: item.category,
    }));
}

async function regenerateAndPersist(
  ctx: MutationCtx,
  mealPlanId: Doc<"mealPlans">["_id"]
) {
  const mealPlan = await requireOwnedMealPlan(ctx, mealPlanId);

  const persons = await ctx.db
    .query("persons")
    .withIndex("by_household", (q) => q.eq("householdId", mealPlan.householdId))
    .collect();

  const items = buildShoppingItems(mealPlan, persons);
  const now = Date.now();

  const existing = await ctx.db
    .query("shoppingLists")
    .withIndex("by_meal_plan", (q) => q.eq("mealPlanId", mealPlanId))
    .first();

  if (existing) {
    await ctx.db.patch(existing._id, {
      weekStart: mealPlan.weekStart,
      items,
      updatedAt: now,
    });
    return existing._id;
  }

  return await ctx.db.insert("shoppingLists", {
    householdId: mealPlan.householdId,
    mealPlanId,
    weekStart: mealPlan.weekStart,
    items,
    generatedAt: now,
    updatedAt: now,
  });
}

export const getByMealPlan = query({
  args: {
    mealPlanId: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    await requireOwnedMealPlan(ctx, args.mealPlanId);

    return await ctx.db
      .query("shoppingLists")
      .withIndex("by_meal_plan", (q) => q.eq("mealPlanId", args.mealPlanId))
      .first();
  },
});

export const generateFromMealPlan = mutation({
  args: {
    mealPlanId: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    await requireOwnedMealPlan(ctx, args.mealPlanId);

    const shoppingListId = await regenerateAndPersist(ctx, args.mealPlanId);
    return {
      success: true,
      shoppingListId,
    };
  },
});

export const refreshFromMealPlan = mutation({
  args: {
    mealPlanId: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    await requireOwnedMealPlan(ctx, args.mealPlanId);

    const shoppingListId = await regenerateAndPersist(ctx, args.mealPlanId);
    return {
      success: true,
      shoppingListId,
    };
  },
});

export const getOrGenerateByMealPlan = mutation({
  args: {
    mealPlanId: v.id("mealPlans"),
  },
  handler: async (ctx, args) => {
    await requireOwnedMealPlan(ctx, args.mealPlanId);

    let shoppingList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_meal_plan", (q) => q.eq("mealPlanId", args.mealPlanId))
      .first();

    if (!shoppingList) {
      const shoppingListId = await regenerateAndPersist(ctx, args.mealPlanId);
      shoppingList = await ctx.db.get(shoppingListId);
    }

    return shoppingList;
  },
});

export const exportByMealPlan = query({
  args: {
    mealPlanId: v.id("mealPlans"),
    format: v.union(v.literal("plain_text"), v.literal("markdown"), v.literal("printable")),
  },
  handler: async (ctx, args) => {
    await requireOwnedMealPlan(ctx, args.mealPlanId);

    const shoppingList = await ctx.db
      .query("shoppingLists")
      .withIndex("by_meal_plan", (q) => q.eq("mealPlanId", args.mealPlanId))
      .first();

    if (!shoppingList) {
      return null;
    }

    return buildExportPayload(shoppingList.items, args.format);
  },
});
