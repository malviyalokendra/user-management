import {auth} from "@/auth";

export default async function page() {
    const session = await auth();
  return (
    <div>
      Hello {session.user.name},
      Pricing page is working fine.
    </div>
  )
}
