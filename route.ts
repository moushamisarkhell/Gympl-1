import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Player } from "@/models";
import { withApiError, ApiError } from "@/lib/apiAuth";

// GET /api/players/compare?ids=id1,id2,id3
export const GET = withApiError(async (req: NextRequest) => {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const ids = (searchParams.get("ids") || "").split(",").filter(Boolean);

  if (ids.length < 2 || ids.length > 4) {
    throw new ApiError("Provide between 2 and 4 player ids to compare", 400);
  }

  const players = await Player.find({ _id: { $in: ids } });
  return NextResponse.json({ success: true, data: players });
});
