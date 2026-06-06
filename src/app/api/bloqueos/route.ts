import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { clubId, courtId, startAt, endAt, reason } = await request.json();
    const block = await prisma.block.create({
      data: { clubId, courtId, startAt: new Date(startAt), endAt: new Date(endAt), reason },
      include: { court: true },
    });
    return NextResponse.json(block);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
