import { NextResponse } from "next/server";
import { getPublishedGlobals } from "@/server/queries/publicContent";

export async function GET() {
  try {
    const globals = await getPublishedGlobals();
    return NextResponse.json({ globals });
  } catch {
    return NextResponse.json(
      { error: "Unable to load global configuration." },
      { status: 500 }
    );
  }
}
