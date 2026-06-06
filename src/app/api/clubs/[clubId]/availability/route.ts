import { NextRequest, NextResponse } from "next/server";
import { getAvailability } from "@/lib/availability";
import { parse } from "date-fns";

interface Params {
  params: Promise<{ clubId: string }>;
}

export async function GET(request: NextRequest, { params }: Params) {
  const { clubId } = await params;
  const dateStr = request.nextUrl.searchParams.get("date");

  if (!dateStr) {
    return NextResponse.json({ error: "date is required" }, { status: 400 });
  }

  const date = parse(dateStr, "yyyy-MM-dd", new Date());
  const availability = await getAvailability(clubId, date);

  return NextResponse.json(availability);
}
