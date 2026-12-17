
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

const temperatures = ["HOT", "COLD"] as const;

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const temperature = request.nextUrl.searchParams.get("temperature");

  if (
    temperature &&
    !temperatures.includes(temperature as (typeof temperatures)[number])
  ) {
    return NextResponse.json(
      { error: "Invalid lead temperature" },
      { status: 400 },
    );
  }

  const leads = await prisma.lead.findMany({
    where: temperature
      ? { temperature }
      : undefined,
    orderBy: [{ nextFollowUp: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ leads });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const interest =
      typeof body.interest === "string" ? body.interest.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const temperature = body.temperature === "HOT" ? "HOT" : "COLD";

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Customer name and phone number are required." },
        { status: 400 },
      );
    }

    const lead = await prisma.lead.create({
      data: {
        name,
        phone,
        email: email || null,
        interest: interest || null,
        notes: notes || null,
        temperature,
        source: "MANUAL",
        status: "NEW",
      },
    });

    return NextResponse.json({ lead }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create lead." },
      { status: 500 },
    );
  }
}
