import {auth} from "@/auth";
import { redirect } from "next/navigation";
import Navbar from "./navbar";

export default async function dashboardLayout({  children }) {

    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

  return (
    <div>

      <Navbar />

    {/* Main Content */}
    <main className="flex-1 p-6 mt-20">
        {children}
    </main>
</div>

  )
}
