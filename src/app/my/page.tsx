import { SessionProvider } from "next-auth/react";
import MyPageClient from "./client";

export default function MyPage() {
  return (
    <SessionProvider>
      <MyPageClient />
    </SessionProvider>
  );
}
