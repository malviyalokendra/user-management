import {auth} from "@/auth";


export default async function ServicePage() {

const session = await auth();
console.log();
  return (
    <div>
      Hello {session.user.name},
      <p>Service page is working fine</p>
    </div>
  )
}
