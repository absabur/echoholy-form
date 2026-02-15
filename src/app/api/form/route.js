import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Submission from "@/models/Submission";
import twilio from "twilio";

export async function POST(request) {
  try {
    await connectDB();

    const { name, mobile, address, quantity, totalPrice } =
      await request.json();

    // Validate required fields
    if (!name || !mobile || !address || !quantity) {
      return NextResponse.json(
        { success: false, message: "All fields are required" },
        { status: 400 },
      );
    }

    // Validate quantity
    // Validation logic for dynamic quantities
    if (quantity < 60 || quantity % 20 !== 0) {
      return NextResponse.json(
        {
          success: false,
          message: "পরিমাণ সর্বনিম্ন ৬০ কেজি হতে হবে এবং ২০ এর গুণিতক হতে হবে।",
        },
        { status: 400 },
      );
    }

    const bdDateTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());

    // Your updated text string
    const text = `New Order!
Name: ${name}
Mobile: ${mobile}
Address: ${address}
Qty: ${quantity}kg
Total: ${totalPrice}tk
Time: ${bdDateTime}`;

    try {
      const twilioClient = twilio(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN,
      );
      // CallMeBot Free API
      await twilioClient.messages.create({
        from: process.env.TWILIO_FROM_NUMBER,
        to: process.env.MY_WHATSAPP,
        body: text,
      });
    } catch (error) {
      console.log(error);
    }

    // Create submission
    const submission = await Submission.create({
      name,
      mobile,
      address,
      quantity,
      totalPrice,
    });

    return NextResponse.json(
      { success: true, data: submission },
      { status: 201 },
    );
  } catch (error) {
    console.error("Submission error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 },
    );
  }
}
