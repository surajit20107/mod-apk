import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { verifyAdminAuth } from "@/lib/auth";
import Apk from "@/models/apk";
import { recordAppAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const authResult = await verifyAdminAuth();

    if (!authResult.authorized) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";

    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: "i" } },
          { packageName: { $regex: search, $options: "i" } },
          { category: { $regex: search, $options: "i" } },
        ],
      };
    }

    const [apps, total] = await Promise.all([
      Apk.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Apk.countDocuments(query),
    ]);

    return NextResponse.json({
      apps,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching apps" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authResult = await verifyAdminAuth();

    if (!authResult.authorized || !("user" in authResult)) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const {
      name,
      image,
      imagePublicId,
      packageName,
      publisher,
      category,
      size,
      rating,
      version,
      platform,
      price,
      description,
      downloadUrl,
      requirements,
      modInfo,
      screenshots,
      screenshotsPublicIds,
      tags,
    } = await req.json();

    const normalizedName = name.toLowerCase().replace(/\s+/g, "");

    const newApk = new Apk({
      name,
      image: image || "https://res.cloudinary.com/eisb73bdosne/image/upload/v1796530218/apk_default_icon_nxy8jf.webp",
      imagePublicId,
      packageName,
      publisher: publisher || `https://play.google.com/store/apps/details?id=${packageName}`,
      category: category || "General",
      // check size already has "MB" or not, if not add "MB" to the size
      size: size ? size.toLowerCase().includes("mb") ? size : `${size} MB` : undefined,
      rating,
      version,
      platform: platform || "Android",
      price: price || "Free",
      description,
      downloadUrl,
      requirements,
      modInfo,
      normalizedName,
      tags,
      screenshots,
      screenshotsPublicIds,
      createdby: authResult.user.username,
    });

    await newApk.save();

    await recordAppAudit({
      action: "create",
      app: newApk.toObject(),
      actor: authResult.user,
    });

    return NextResponse.json(
      { message: "App uploaded successfully" },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Error uploading app" },
      { status: 500 },
    );
  }
}
