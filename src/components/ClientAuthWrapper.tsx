"use client";

import { useEffect, useState, ReactNode } from "react";
import LoginPage from "./login-COMPO"; // adjust the path to your login page

interface Props {
  children: ReactNode;
}

export default function ClientAuthWrapper({ children }: Props) {
  const [hasCredentials, setHasCredentials] = useState<boolean | null>(null);

  const checkCredentials = () => {
    const fbPageId = localStorage.getItem("FB_PAGE_ID");
    const fbPageToken = localStorage.getItem("FB_PAGE_TOKEN");
    const appUrl = localStorage.getItem("NEXT_PUBLIC_APP_URL");
    const geminiKey = localStorage.getItem("GEMINI_API_KEY");

    setHasCredentials(!!(fbPageId && fbPageToken && appUrl && geminiKey));
  };

  useEffect(() => {
    checkCredentials();

    // Listen for changes in localStorage (when user saves credentials)
    const handleStorageChange = () => {
      checkCredentials();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  if (hasCredentials === null) return null; // still checking
  if (!hasCredentials) return <LoginPage onLoginSuccess={checkCredentials} />;

  return <>{children}</>;
}
