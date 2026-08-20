"use client";

import { logoutUser } from '../lib/actions';

export default function page() {

return (
    <div>
      <form action={logoutUser}>  
      <button className='bg-blue-600 text-white font-medium py-2 px-4 rounded hover:bg-blue-700 transition' type="submit">
        Logout
      </button>
        </form>
    </div>
  )
}
