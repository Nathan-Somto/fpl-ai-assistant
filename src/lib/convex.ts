import { ConvexReactClient } from "convex/react";

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;

if (!CONVEX_URL) {
  throw new Error(
    "Missing NEXT_PUBLIC_CONVEX_URL environment variable. " +
    "This should be set automatically by `npx convex dev`. " +
    "If you're not using `npx convex dev`, you'll need to set this variable manually."
  );
}

export const convex = new ConvexReactClient(CONVEX_URL);

// Helper function for API calls
export const api = convex;