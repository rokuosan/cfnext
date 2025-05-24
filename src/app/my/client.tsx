"use client";

import { useSession } from "next-auth/react";

export default function MyPageClient() {
  const { data: session } = useSession();
  console.log(session);
  return (
    <div className="p-5 container mx-auto max-w-xl">
      <h1 className="text-2xl font-bold mb-5 text-white">My Page</h1>
      <pre>{JSON.stringify(session, null, 2)}</pre>
    </div>
  );
}
