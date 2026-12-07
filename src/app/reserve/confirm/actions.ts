"use server";

import { redirect } from "next/navigation";
import { getBookingStore } from "@/lib/booking-store";
import { getClosureStore } from "@/lib/closures";
import { type CustomerErrors, validateCustomer } from "@/lib/customer";
import { parseSelection, reserve } from "@/lib/reserve";

export type ConfirmState = {
  status: "idle" | "invalid" | "full" | "unreadable";
  errors: CustomerErrors;
  values: { name: string; phone: string; email: string };
};

function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v : "";
}

export async function confirmReservation(_prev: ConfirmState, formData: FormData): Promise<ConfirmState> {
  const values = { name: text(formData, "name"), phone: text(formData, "phone"), email: text(formData, "email") };
  const sel = parseSelection({
    menu: text(formData, "menu"),
    staff: text(formData, "staff"),
    date: text(formData, "date"),
    time: text(formData, "time"),
  });
  // 選んだ内容が読めない（隠し項目を作り替えた等）。はじめから選び直す案内を出す
  if (!sel) return { status: "unreadable", errors: {}, values };

  const checked = validateCustomer(values);
  if (!checked.ok) return { status: "invalid", errors: checked.errors, values };

  const result = await reserve(getBookingStore(), sel, checked.customer, new Date(), getClosureStore());
  if (result.status === "full") return { status: "full", errors: {}, values };
  redirect(`/reserve/done?id=${encodeURIComponent(result.booking.id)}`);
}
