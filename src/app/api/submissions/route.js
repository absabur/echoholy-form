import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Submission from "@/models/Submission";
import jwt from "jsonwebtoken";

export async function GET(request) {
  try {
    // Check authentication
    const token = request.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 },
      );
    }

    await connectDB();

    const submissions = await Submission.find({}).sort({ createdAt: -1 });

    return NextResponse.json(
      { success: true, data: submissions },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch submissions error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
