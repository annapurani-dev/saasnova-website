import { NextResponse } from "next/server";
import {
  getPublishedCareerRoles,
  getPublishedGlobalByKey,
} from "@/server/queries/publicContent";

export async function GET() {
  try {
    const [roles, config] = await Promise.all([
      getPublishedCareerRoles(),
      getPublishedGlobalByKey("careers_config"),
    ]);

    return NextResponse.json({ roles, config });
  } catch {
    return NextResponse.json(
      { error: "Unable to load careers." },
      { status: 500 }
    );
  }
}
