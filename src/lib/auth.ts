import { NextAuthOptions } from "next-auth"
import  CredentialsProvider  from "next-auth/providers/credentials"
import connectDb from "./db"
import User from "@/model/user.model"
import bcrypt from "bcryptjs"
import Google from "next-auth/providers/google"

//sign in

//email password
//email check === user exist
//check password
//signin successfully
// user data




const authOptions:NextAuthOptions={  
    providers:[
//login kaise karoge
 CredentialsProvider({
    name:"Credentials",
    credentials:{
        email:{label:'Email',type:'text'},
        password:{label:'Password',type:'password'}
    },
   async authorize(credentials) {
       const email=credentials?.email
       const password=credentials?.password
        if(!email || !password){
            throw new Error("email or password is not found")
        }
        await connectDb()
       const user=await User.findOne({email: email.trim().toLowerCase()})
       if(!user){
            throw new Error("user not found")
        }
       if (!user.password) {
            throw new Error("Please sign in with the provider you used to create this account.")
        }
       const isMatch=await bcrypt.compare(password,user.password)
        if(!isMatch){
        throw new Error("incorrect Password")
        }

        return {
            id:user._id,
            name:user.name,
            email:user.email,
            image:user.image
        }

    },
 }),

 Google({
    clientId:process.env.GOOGLE_CLIENT_ID!,
    clientSecret:process.env.GOOGLE_CLIENT_SECRET!
 })



    ],
    callbacks:{
        // token ke ander user details daali
        async signIn({account,user}) {
            if(account?.provider=="google"){
                await connectDb()
                let existUser=await User.findOne({email:user?.email})
                if(!existUser){
                     existUser=await User.create({
                        name:user.name,
                        email:user?.email
                    })
                }
           user.id=existUser._id as string
              
            }
            return true
        },
       
        async jwt({token,user,trigger,session}) {
            if(user){
            token.id=user.id
            token.name=user.name
            token.email=user.email
            token.image=user.image
            }
            if (trigger === "update" && session) {
                token.name = session.name ?? token.name
                token.image = session.image ?? token.image
            }
            return token
        },
   // session ke ander user details daalega

        session({session,token}){
            if(session.user){
                session.user.id=token.id as string
                session.user.name=token.name
                session.user.email=token.email
                session.user.image=token.image as string
            }
            return session
        }



    },
    session:{
     strategy:'jwt',
     maxAge:30*24*60*60
    },
    pages:{
     signIn:'/login',
     error:'/login'

    },
    secret:process.env.NEXT_AUTH_SECRET
}
export default authOptions


// sign in

// token generate

// token ke ander user details daal di

// session ke ander user ki details daalni hai token se

