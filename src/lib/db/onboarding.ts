"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { TablesInsert } from "@/lib/database.types";
import { ensureProfile } from "@/lib/db/profiles";
import { createClient } from "@/lib/supabase/server";

const hexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const onboardingSchema = z.object({
  monthlyIncome: z.number().nonnegative(),
  fixedExpenses: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        amount: z.number().positive(),
      }),
    )
    .max(50),
  categories: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        icon: z.string().trim().min(1).max(8),
        color: hexColorSchema,
      }),
    )
    .min(1)
    .max(50),
});

export async function completeOnboarding(input: unknown) {
  try {
    const parsed = onboardingSchema.parse(input);
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("กรุณาเข้าสู่ระบบอีกครั้ง");
    }

    const profile = await ensureProfile(supabase, user.id);

    if (profile.onboarded) {
      throw new Error("บัญชีนี้ตั้งค่าเริ่มต้นเสร็จแล้ว");
    }

    const { error: fixedDeleteError } = await supabase
      .from("fixed_expenses")
      .delete()
      .eq("user_id", user.id);

    if (fixedDeleteError) {
      console.error("Failed to clear fixed expenses", fixedDeleteError);
      throw new Error("ไม่สามารถบันทึกรายจ่ายประจำได้");
    }

    const { error: categoriesDeleteError } = await supabase
      .from("categories")
      .delete()
      .eq("user_id", user.id);

    if (categoriesDeleteError) {
      console.error("Failed to clear categories", categoriesDeleteError);
      throw new Error("ไม่สามารถบันทึกหมวดค่าใช้จ่ายได้");
    }

    if (parsed.fixedExpenses.length > 0) {
      const fixedRows: TablesInsert<"fixed_expenses">[] =
        parsed.fixedExpenses.map((expense) => ({
          user_id: user.id,
          name: expense.name,
          amount: expense.amount,
          is_active: true,
        }));

      const { error: fixedInsertError } = await supabase
        .from("fixed_expenses")
        .insert(fixedRows);

      if (fixedInsertError) {
        console.error("Failed to insert fixed expenses", fixedInsertError);
        throw new Error("ไม่สามารถบันทึกรายจ่ายประจำได้");
      }
    }

    const categoryRows: TablesInsert<"categories">[] = parsed.categories.map(
      (category, index) => ({
        user_id: user.id,
        name: category.name,
        icon: category.icon,
        color: category.color,
        sort_order: index,
        is_active: true,
      }),
    );

    const { error: categoryInsertError } = await supabase
      .from("categories")
      .insert(categoryRows);

    if (categoryInsertError) {
      console.error("Failed to insert categories", categoryInsertError);
      throw new Error("ไม่สามารถบันทึกหมวดค่าใช้จ่ายได้");
    }

    const { error: profileUpdateError } = await supabase
      .from("profiles")
      .update({
        monthly_income: parsed.monthlyIncome,
        currency: "THB",
        onboarded: true,
      })
      .eq("id", user.id);

    if (profileUpdateError) {
      console.error("Failed to update profile onboarding", profileUpdateError);
      throw new Error("ไม่สามารถบันทึกข้อมูลเริ่มต้นได้");
    }

    revalidatePath("/");
    revalidatePath("/onboarding");
    revalidatePath("/entry");

    return { ok: true };
  } catch (error) {
    console.error("completeOnboarding failed", error);

    if (error instanceof z.ZodError) {
      throw new Error("กรุณาตรวจสอบข้อมูลที่กรอกอีกครั้ง");
    }

    if (error instanceof Error) {
      throw new Error(error.message);
    }

    throw new Error("บันทึกการตั้งค่าไม่สำเร็จ");
  }
}
