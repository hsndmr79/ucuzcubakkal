import type { UIMessage } from "ai";
import { sonKullaniciMetni, bilgiCevabiAsync, bilgiStreamResponse } from "@/lib/ai-cevap";

export const maxDuration = 30;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const messages: UIMessage[] = body.messages ?? [];
  const userName: string | undefined = body.userName;
  const userGender: "male" | "female" = body.userGender ?? "male";
  const salutation = userName
    ? `${userName} ${userGender === "female" ? "Hanımefendi" : "Bey"}`
    : "Değerli Üyemiz";

  const soru = sonKullaniciMetni(messages);
  const { cevap } = await bilgiCevabiAsync(soru, salutation, "musteri");
  return bilgiStreamResponse(cevap);
}
