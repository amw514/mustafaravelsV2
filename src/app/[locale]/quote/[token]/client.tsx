"use client";

import { useEffect } from "react";
import { markQuoteViewed } from "@/app/actions";

// Lets the agency see in the admin when the customer opened the quote.
export function MarkViewed({ token }: { token: string }) {
  useEffect(() => {
    void markQuoteViewed(token);
  }, [token]);
  return null;
}

