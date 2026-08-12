import Nextauth from "next-auth"
import authoption from "@/lib/auth"



const handler = Nextauth(authoption)
export {handler as GET,handler as POST };
