// @/lib/credentials.ts
"use client";
// @/lib/credentials.jsx
import { useState, useEffect } from "react";

/**
 * Hook to get all credentials from localStorage safely
 */
export function getCredential() {
  const [credentials, setCredentials] = useState({
    fbPageId: null,
    fbPageToken: null,
    appUrl: null,
    geminiKey: null,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCredentials({
        fbPageId: localStorage.getItem("FB_PAGE_ID"),
        fbPageToken: localStorage.getItem("FB_PAGE_TOKEN"),
        appUrl: localStorage.getItem("NEXT_PUBLIC_APP_URL"),
        geminiKey: localStorage.getItem("GEMINI_API_KEY"),
      });
    }
  }, []);

  return credentials;
}

/**
 * Hook to get a single credential by key
 * @param {string} key "fbPageId" | "fbPageToken" | "appUrl" | "geminiKey"
 */
export function useCredential(key) {
  const creds = getCredential();
  return creds[key] || null;
}
