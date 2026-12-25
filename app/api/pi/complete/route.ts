import { NextRequest, NextResponse } from 'next/server';
import { sorgu, calistir } from "@/lib/db";

// Pi anahtarı yalnızca ortam değişkeninden okunur (.env.local), koda yazılmaz
const PI_API_KEY = process.env.PI_API_KEY || '';
const PI_API_URL = 'https://api.minepi.com';

// Tutar ve sipariş kodu istemciden değil, Pi'nin döndürdüğü ödeme kaydından okunur.
async function siparisiOdendiYap(paymentId: string, odeme: any) {
  try {
    const grup = (odeme?.metadata?.orderId || '').toString();
    if (!grup) return;
    const satirlar = await sorgu("SELECT total FROM orders WHERE grup = $1 AND odeme = 'bekliyor'", [grup]);
    if (!satirlar.length) return;
    const beklenen = satirlar.reduce((a: number, s: any) => a + Number(s.total), 0);
    if (Number(odeme.amount) + 0.0001 < beklenen) {
      console.error('[Pi Complete] Eksik tutar:', grup, odeme.amount, beklenen);
      return;
    }
    await calistir("UPDATE orders SET odeme = 'odendi', payment_id = $1 WHERE grup = $2 AND odeme = 'bekliyor'", [paymentId, grup]);
  } catch (e) {
    // Ödeme Pi'de tamamlandı; kayıt hatası alıcıya başarısız ödeme gibi gösterilmez
    console.error('[Pi Complete] Sipariş güncellenemedi:', e);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentId, txid } = body;

    if (!paymentId || !txid) {
      return NextResponse.json(
        { success: false, error: 'paymentId veya txid eksik' },
        { status: 400 }
      );
    }

    if (!PI_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'Pi API anahtari tanimli degil (PI_API_KEY ortam degiskenini ayarla)' },
        { status: 500 }
      );
    }

    // Pi Network API'ye tamamlama gonder
    const response = await fetch(`${PI_API_URL}/v2/payments/${paymentId}/complete`, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${PI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ txid }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      console.error('[Pi Complete] API hatasi:', response.status, errData);
      return NextResponse.json(
        { success: false, error: `Pi API hatasi: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    await siparisiOdendiYap(paymentId, data);

    return NextResponse.json({
      success: true,
      paymentId,
      txid,
      data,
    });

  } catch (error: any) {
    console.error('[Pi Complete] Sunucu hatasi:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Sunucu hatasi' },
      { status: 500 }
    );
  }
}
