import { NextResponse } from "next/server";
import { getCvDocument } from "@/lib/supabase-portfolio";

export const dynamic = "force-dynamic";

export async function GET() {
  const cv = await getCvDocument();

  if (!cv) {
    return new NextResponse("CV not found", { status: 404 });
  }

  const response = await fetch(cv.url, { cache: "no-store" });

  if (!response.ok || !response.body) {
    return new NextResponse("CV could not be downloaded", { status: 502 });
  }

  return new NextResponse(response.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Mehedi-Hasan-Nayem-CV.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
