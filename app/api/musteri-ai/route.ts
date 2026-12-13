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
  const gecmis = messages
    .filter((m) => m.role === "user")
    .map((m) =>
      m.parts
        .filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join(" ")
    )
    .filter((t) => t.trim().length > 0);
  const { cevap } = await bilgiCevabiAsync(soru, salutation, "musteri", gecmis);
  return bilgiStreamResponse(cevap);
}
