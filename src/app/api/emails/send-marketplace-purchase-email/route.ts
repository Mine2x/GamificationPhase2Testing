import { NextResponse } from "next/server";
import { sendPurchaseEmail } from "@/lib/sendPurchaseEmail";
// import { getSystemConstants, ENV } from "@/lib/constants";

function emailIsValid (email: string) {
  return /\S+@\S+\.\S+/.test(email)
}

export async function POST(request: Request) {
    try {
        const { userinfo, product } = await request.json();

        if (!userinfo) {
            return NextResponse.json(
                { error: "Missing email in JSON" },
                { status: 400 }
            );
        } else if (!emailIsValid(userinfo.email)) {
            return NextResponse.json(
                { error: "Invalid email in JSON" },
                { status: 400 }
            );
        } else if (!product) {
            return NextResponse.json(
                { error: "Invalid productname in JSON" },
                { status: 400 }
            );
        }

        sendPurchaseEmail(userinfo, product);

        return NextResponse.json({ success: true }); 

    } catch (e: any) {
        console.error("Error sending kudos email:", e);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

}