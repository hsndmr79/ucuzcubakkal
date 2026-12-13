import { getDb } from "@/lib/db";

// E-posta kuyruğu: SMTP_HOST tanımlıysa kayıt 'bekliyor' (gerçek gönderim worker'ı
// ortamda yapılandırılınca işlenecek); yoksa 'simule-edildi' olarak işaretlenir
// ve gönderildiği varsayılan dürüst demo davranışı uygulanır.

export function epostaKuyrugaEkle(to: string, subject: string, body: string): number {
  const db = getDb();
  const smtpVar = !!process.env.SMTP_HOST;
  const simuleMi = !smtpVar;
  const res: any = db
    .prepare(
      "INSERT INTO emails_outbox (to_email, subject, body, status, sent_at) VALUES (?, ?, ?, ?, ?)"
    )
    .run(
      to,
      subject,
      body,
      simuleMi ? "simule-edildi" : "bekliyor",
      simuleMi ? new Date().toISOString().slice(0, 19).replace("T", " ") : null
    );
  return Number(res.lastInsertRowid);
}
