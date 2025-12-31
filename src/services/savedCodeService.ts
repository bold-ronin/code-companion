import { supabase } from "@/integrations/supabase/client";

export interface SavedCode {
  id: string;
  user_id: string;
  title: string;
  prompt: string;
  code: string;
  language: string;
  created_at: string;
  updated_at: string;
}

export const savedCodeService = {
  async getAll(): Promise<SavedCode[]> {
    const { data, error } = await supabase
      .from("saved_code")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getById(id: string): Promise<SavedCode | null> {
    const { data, error } = await supabase
      .from("saved_code")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async create(params: { title: string; prompt: string; code: string; language?: string }): Promise<SavedCode> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("saved_code")
      .insert({
        user_id: user.id,
        title: params.title,
        prompt: params.prompt,
        code: params.code,
        language: params.language || "typescript",
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, params: Partial<{ title: string; prompt: string; code: string; language: string }>): Promise<SavedCode> {
    const { data, error } = await supabase
      .from("saved_code")
      .update(params)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("saved_code")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },
};
