
"use client";

import { SessionProvider } from "next-auth/react";
import { WishlistProvider } from "@/components/WishlistProvider";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <WishlistProvider>
        {children}
      </WishlistProvider>
    </SessionProvider>
  );
}
