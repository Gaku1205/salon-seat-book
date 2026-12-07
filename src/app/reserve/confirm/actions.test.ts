import { describe, expect, it, vi } from "vitest";
import { type ConfirmState, confirmReservation } from "./actions";

// 読めない入力の判定だけを見る。保存や画面遷移には進まない
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/booking-store", () => ({ getBookingStore: vi.fn() }));
vi.mock("@/lib/closures", () => ({ getClosureStore: vi.fn() }));

const prev: ConfirmState = { status: "idle", errors: {}, values: { name: "", phone: "", email: "" } };

function form(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

describe("confirmReservation", () => {
  it("選んだ内容が読めないとき unreadable を返す（埋まった扱いにしない）", async () => {
    const state = await confirmReservation(
      prev,
      form({ menu: "no-such-menu", staff: "a", date: "2026-11-23", time: "15:00" }),
    );
    expect(state.status).toBe("unreadable");
  });

  it("内容の欄が足りないときも unreadable を返す", async () => {
    const state = await confirmReservation(prev, form({ menu: "cut", staff: "a", date: "2026-11-23" }));
    expect(state.status).toBe("unreadable");
  });
});
