import Link from "next/link";

/** Kişisel veri istenen formların altındaki aydınlatma notu. */
export function KvkkNotu() {
  return (
    <p className="text-xs text-muted-foreground leading-relaxed">
      Bilgilerinizin nasıl işlendiğini{" "}
      <Link href="/kvkk" target="_blank" className="text-primary underline underline-offset-2">
        KVKK Aydınlatma Metni
      </Link>
      &apos;nde okuyabilirsiniz.
    </p>
  );
}
