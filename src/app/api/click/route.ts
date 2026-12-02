import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function POST(req: NextRequest) {
  const { linkId } = await req.json();

  if (!linkId || typeof linkId !== "string") {
    return NextResponse.json({ error: "Invalid linkId" }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const db = client.db("linknamu");
    await db.collection("clicks").updateOne(
      { linkId },
      { $inc: { count: 1 } },
      { upsert: true }
    );
    return NextResponse.json({ ok: true });
  } catch {
    // MongoDB 미설정 시 클릭 수 저장 없이 성공 응답
    return NextResponse.json({ ok: true });
  }
}
