import { tekil } from "@/lib/db";

// E-posta kuyruğu: SMTP_HOST tanımlıysa kayıt 'bekliyor' (gerçek gönderim worker'ı
// ortamda yapılandırılınca işlenecek); yoksa 'simule-edildi' olarak işaretlenir
// ve gönderildiği varsayılan dürüst demo davranışı uygulanır.

export async function epostaKuyrugaEkle(to: string, subject: string, body: string): Promise<number> {
  const smtpVar = !!process.env.SMTP_HOST;
  const simuleMi = !smtpVar;
  const res: any = await tekil(
    "INSERT INTO emails_outbox (to_email, subject, body, status, sent_at) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [
      to,
      subject,
      body,
      simuleMi ? "simule-edildi" : "bekliyor",
      simuleMi ? new Date().toISOString().slice(0, 19).replace("T", " ") : null,
    ]
  );
  return Number(res?.id ?? 0);
}
