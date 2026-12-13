import type { UIMessage } from "ai";
import { sonKullaniciMetni, bilgiCevabiAsync, bilgiStreamResponse } from "@/lib/ai-cevap";

export const maxDuration = 30;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const messages: UIMessage[] = body.messages ?? [];
  const userName: string | undefined = body.sellerName ?? body.userName;
  const userGender: "male" | "female" = body.sellerGender ?? body.userGender ?? "male";
  const salutation = userName
    ? `${userName} ${userGender === "female" ? "Hanımefendi" : "Bey"}`
    : "Değerli Satıcımız";

  const soru = sonKullaniciMetni(messages);
  const { cevap } = await bilgiCevabiAsync(soru, salutation, "satici");
  return bilgiStreamResponse(cevap);
}
