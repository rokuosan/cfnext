"use client";

import { useState } from "hono/jsx";
import { useSession } from "next-auth/react";
import { apiClient } from "../api/[[...route]]/client";

export default function MyPageClient() {
  const { data: session } = useSession();

  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const formData = new FormData(e.currentTarget);
    console.log(formData);
    const res = await apiClient.api.articles.$post({
      form: {
        title: formData.get('title') as string,
        content: formData.get('content') as string,
      },
      init: {
        credentials: 'include',
      },
    });
    const data = await res.json();
    if ('error' in data) {
      setNotice(data.error ?? null);
    } else {
      setNotice(data.title ?? null);

      e.currentTarget.reset(); // フォームをリセット
    }
  };

  return (
    <div className="p-5 container mx-auto max-w-xl">
      <h1 className="text-2xl font-bold mb-5 text-white">{session?.user?.name}&apos;s Page</h1>
      {/* POST /api/articles するform */}
      <form onSubmit={handleSubmit}>
        <input type="text" name="title" placeholder="Title" className="text-black bg-white mb-2" />
        <input type="text" name="content" placeholder="Content" className="text-black bg-white mb-2" />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">Create</button>
      </form>
      {notice && <div className="text-green-500">{notice}</div>}
    </div>
  );
}
