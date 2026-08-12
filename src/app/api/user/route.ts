import authOptions from "@/lib/auth";
import connectDb from "@/lib/db";
import User from "@/model/user.model";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        await connectDb()
        const session = await getServerSession(authOptions)
        if (!session || !session.user.email || !session.user.id) {
            return NextResponse.json(
                { message: "You must be signed in to view this profile." },
                { status: 401 }
            )
        }
        const user = await User.findById(session.user.id).select("-password")
        if (!user) {
            return NextResponse.json(
                { message: "User not found." },
                { status: 404 }
            )
        }

        return NextResponse.json(
            { id: user._id.toString(), name: user.name, email: user.email, image: user.image },
            {status:200}
        )

    } catch (error) {
        console.error("Profile fetch failed", error)
  return NextResponse.json(
                { message: "Unable to load this profile right now." },
                { status: 500 }
            )
    }
}
