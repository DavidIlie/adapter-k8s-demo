import { pingDatabase } from "@/lib/db";

export async function GET() {
  try {
    await pingDatabase();
    return Response.json({ status: "ok", database: "connected" });
  } catch {
    return Response.json({ status: "degraded", database: "unavailable" }, { status: 503 });
  }
}
