import { NextResponse } from "next/server";
import { sendKudosEmail } from "@/lib/sendKudosEmail";

function emailIsValid(email: string) {
  return /\S+@\S+\.\S+/.test(email);
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "Missing email in JSON" },
        { status: 400 }
      );
    } else if (!emailIsValid(email.useremail)) {
      return NextResponse.json(
        { error: "Invalid email in JSON" },
        { status: 400 }
      );
    }

    const recipient = email.useremail;
    sendKudosEmail(recipient);

    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error("Error sending kudos email:", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
