
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

const validTemperatures = ["HOT", "COLD"];
const validStatuses = [
  "NEW",
  "CONTACTED",
  "FOLLOW_UP",
  "CONVERTED",
  "LOST",
];

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const data: {
      name?: string;
      phone?: string;
      email?: string | null;
      interest?: string | null;
      notes?: string | null;
      temperature?: string;
      status?: string;
      nextFollowUp?: Date | null;
      lastContactedAt?: Date;
      convertedAt?: Date;
    } = {};

    if (typeof body.name === "string" && body.name.trim()) {
      data.name = body.name.trim();
    }

    if (typeof body.phone === "string" && body.phone.trim()) {
      data.phone = body.phone.trim();
    }

    if (typeof body.email === "string") {
      data.email = body.email.trim() || null;
    }

    if (typeof body.interest === "string") {
      data.interest = body.interest.trim() || null;
    }

    if (typeof body.notes === "string") {
      data.notes = body.notes.trim() || null;
    }

    if (
      typeof body.temperature === "string" &&
      validTemperatures.includes(body.temperature)
    ) {
      data.temperature = body.temperature;
    }

    if (
      typeof body.status === "string" &&
      validStatuses.includes(body.status)
    ) {
      data.status = body.status;

      if (body.status === "CONTACTED") {
        data.lastContactedAt = new Date();
      }

      if (body.status === "CONVERTED") {
        data.convertedAt = new Date();
      }
    }

    if (body.nextFollowUp === null) {
      data.nextFollowUp = null;
    } else if (typeof body.nextFollowUp === "string") {
      const date = new Date(body.nextFollowUp);

      if (Number.isNaN(date.getTime())) {
        return NextResponse.json(
          { error: "Invalid follow-up date." },
          { status: 400 },
        );
      }

      data.nextFollowUp = date;
    }

    const lead = await prisma.lead.update({
      where: { id },
      data,
    });

    return NextResponse.json({ lead });
  } catch {
    return NextResponse.json(
      { error: "Unable to update lead. It may no longer exist." },
      { status: 404 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext,
) {
  const admin = await requireAdmin();

  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { id } = await params;

    await prisma.lead.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to delete lead. It may no longer exist." },
      { status: 404 },
    );
  }
}
