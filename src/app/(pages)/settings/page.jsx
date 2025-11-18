"use client";

import { useState, useEffect } from "react";

export default function SettingsPage() {
  const [fbPageId, setFbPageId] = useState("");
  const [fbPageToken, setFbPageToken] = useState("");
  const [appUrl, setAppUrl] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [saved, setSaved] = useState(false);

  // Fetch credentials from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      setFbPageId(localStorage.getItem("FB_PAGE_ID") || "");
      setFbPageToken(localStorage.getItem("FB_PAGE_TOKEN") || "");
      setAppUrl(localStorage.getItem("NEXT_PUBLIC_APP_URL") || "");
      setGeminiKey(localStorage.getItem("GEMINI_API_KEY") || "");
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("FB_PAGE_ID", fbPageId);
    localStorage.setItem("FB_PAGE_TOKEN", fbPageToken);
    localStorage.setItem("NEXT_PUBLIC_APP_URL", appUrl);
    localStorage.setItem("GEMINI_API_KEY", geminiKey);

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-lg space-y-4">
      <h2 className="text-2xl font-bold">Settings</h2>

      <label className="block">
        <span className="font-medium">FB Page ID</span>
        <input
          type="text"
          value={fbPageId}
          onChange={(e) => setFbPageId(e.target.value)}
          className="mt-1 block w-full border rounded p-2"
        />
      </label>

      <label className="block">
        <span className="font-medium">FB Page Token</span>
        <input
          type="text"
          value={fbPageToken}
          onChange={(e) => setFbPageToken(e.target.value)}
          className="mt-1 block w-full border rounded p-2"
        />
      </label>

      <label className="block">
        <span className="font-medium">App URL</span>
        <input
          type="text"
          value={appUrl}
          onChange={(e) => setAppUrl(e.target.value)}
          className="mt-1 block w-full border rounded p-2"
        />
      </label>

      <label className="block">
        <span className="font-medium">Gemini API Key</span>
        <input
          type="text"
          value={geminiKey}
          onChange={(e) => setGeminiKey(e.target.value)}
          className="mt-1 block w-full border rounded p-2"
        />
      </label>

      <button
        onClick={handleSave}
        className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
      >
        Save
      </button>

      {saved && (
        <p className="text-green-600 text-center mt-2">
          Credentials saved successfully!
        </p>
      )}
    </div>
  );
}
