import { rssXml } from "@/lib/rss";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(await rssXml(), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
