import authOptions from "@/lib/auth";
import uploadOnCloudinary from "@/lib/cloudinary";
import connectDb from "@/lib/db";
import User from "@/model/user.model";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest) {
    try {
        await connectDb()
        const session=await getServerSession(authOptions)
        if(!session || !session.user.email || !session.user.id){
            return NextResponse.json(
                {message:"You must be signed in to update your profile."},
                {status:401}
            )
        }

      const formData=await req.formData()
      const rawName=formData.get("name")
      const name=typeof rawName === "string" ? rawName.trim() : ""
      const uploadedFile=formData.get("file")
      const file=uploadedFile instanceof File ? uploadedFile : null

      if (!name || name.length > 60) {
        return NextResponse.json({ message: "Name must be between 1 and 60 characters." }, { status: 400 })
      }

      if (file && (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024)) {
        return NextResponse.json({ message: "Choose an image under 5 MB (JPG, PNG, WebP, or GIF)." }, { status: 400 })
      }

      const update: { name: string; image?: string } = { name }

      if(file){
        const imageUrl=await uploadOnCloudinary(file)
        if (!imageUrl) {
          return NextResponse.json({ message: "Image upload is currently unavailable. Please check the Cloudinary configuration and try again." }, { status: 503 })
        }
        update.image=imageUrl
      }

   const user = await User.findOneAndUpdate(
    { email: session.user.email.toLowerCase() },
    update,
    { new: true, runValidators: true }
   ).select("name email image")

   if(!user){
     return NextResponse.json(
                {message:"User not found."},
                {status:404}
            )
   }

   return NextResponse.json(
                { id: user._id.toString(), name: user.name, email: user.email, image: user.image },
                {status:200}
            )

    } catch (error) {
        console.error("Profile update failed", error)
          return NextResponse.json(
                {message:"Unable to update your profile right now."},
                {status:500}
            )
    }
}
