import { NextResponse } from "next/server";
import { requireAdminUser } from "../../../../lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { user, admin } = await requireAdminUser();
    return NextResponse.json({ isAdmin: true, user: { id: user.id, email: user.email }, admin: { role: admin.role, email: admin.email } });
  } catch (error) {
    return NextResponse.json({ isAdmin: false, error: error?.message || "Unauthorized" }, { status: error?.status || 401 });
  }
}
