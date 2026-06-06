import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { clubId, name, type, pricePerSlot, order } = await request.json();

    const court = await prisma.court.create({
      data: { clubId, name, type, pricePerSlot, order },
    });

    return NextResponse.json(court);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
