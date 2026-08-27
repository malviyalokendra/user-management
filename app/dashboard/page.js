import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();

  return (
    <div>
      <h1>Dashboard</h1>

      <p>Welcome, {session.user.name}</p>

      <p>Email: {session.user.email}</p>
    </div>
  );
}

