import { defaultCategories } from "../constants/defaults";
import { isSupabaseConfigured, supabase } from "../supabase/client";
import { shortId } from "../utils/format";
import { Category, CategoryType } from "../../types/finance";
import { readDb, updateDb } from "./localStore";

export type CategoryInput = {
  name: string;
  type: CategoryType;
  icon?: string;
  color?: string;
};

export const categoryService = {
  async ensureDefaultCategories(userId: string) {
    const categories = await this.list(userId);
    if (categories.length > 0) return categories;
    const defaults = defaultCategories(userId);
    if (isSupabaseConfigured) {
      const payload = defaults.map(({ id: _id, ...category }) => category);
      const { data, error } = await supabase.from("categories").insert(payload).select("*");
      if (error) throw error;
      return (data ?? []) as Category[];
    }
    await updateDb((db) => ({ ...db, categories: defaults }));
    return defaults;
  },

  async list(userId: string, type?: CategoryType): Promise<Category[]> {
    if (isSupabaseConfigured) {
      let query = supabase.from("categories").select("*").eq("user_id", userId).order("created_at");
      if (type) query = query.eq("type", type);
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as Category[];
    }
    const categories = (await readDb()).categories;
    return type ? categories.filter((category) => category.type === type) : categories;
  },

  async create(userId: string, input: CategoryInput) {
    const category: Category = {
      id: shortId(),
      user_id: userId,
      name: input.name,
      type: input.type,
      icon: input.icon ?? "CircleDollarSign",
      color: input.color ?? "#10B981",
      created_at: new Date().toISOString(),
    };
    if (isSupabaseConfigured) {
      const { id: _id, ...payload } = category;
      const { data, error } = await supabase.from("categories").insert(payload).select("*").single();
      if (error) throw error;
      return data as Category;
    }
    await updateDb((db) => ({ ...db, categories: [category, ...db.categories] }));
    return category;
  },

  async update(id: string, input: Partial<CategoryInput>) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from("categories").update(input).eq("id", id).select("*").single();
      if (error) throw error;
      return data as Category;
    }
    let updated: Category | undefined;
    await updateDb((db) => ({
      ...db,
      categories: db.categories.map((category) => {
        if (category.id !== id) return category;
        updated = { ...category, ...input };
        return updated;
      }),
    }));
    if (!updated) throw new Error("Kategori tidak ditemukan.");
    return updated;
  },

  async remove(id: string) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from("categories").delete().eq("id", id);
      if (error) throw error;
      return;
    }
    await updateDb((db) => ({ ...db, categories: db.categories.filter((category) => category.id !== id) }));
  },
};
