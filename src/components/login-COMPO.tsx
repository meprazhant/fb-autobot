"use client";

import { useState } from "react";

interface LoginPageProps {
  onLoginSuccess?: () => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [fbPageId, setFbPageId] = useState("");
  const [fbPageToken, setFbPageToken] = useState("");
  const [appUrl, setAppUrl] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem("FB_PAGE_ID", fbPageId);
    localStorage.setItem("FB_PAGE_TOKEN", fbPageToken);
    localStorage.setItem("NEXT_PUBLIC_APP_URL", appUrl);
    localStorage.setItem("GEMINI_API_KEY", geminiKey);

    setSaved(true);
    setTimeout(() => setSaved(false), 3000);

    // Notify wrapper to re-check credentials
    if (onLoginSuccess) onLoginSuccess();
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white shadow-md rounded-lg space-y-4">
      <h2 className="text-xl font-bold">Enter Your Credentials</h2>

      <input
        type="text"
        placeholder="FB Page ID"
        value={fbPageId}
        onChange={(e) => setFbPageId(e.target.value)}
        className="w-full border p-2 rounded"
      />
      <input
        type="text"
        placeholder="FB Page Token"
        value={fbPageToken}
        onChange={(e) => setFbPageToken(e.target.value)}
        className="w-full border p-2 rounded"
      />
      <input
        type="text"
        placeholder="App URL"
        value={appUrl}
        onChange={(e) => setAppUrl(e.target.value)}
        className="w-full border p-2 rounded"
      />
      <input
        type="text"
        placeholder="Gemini API Key"
        value={geminiKey}
        onChange={(e) => setGeminiKey(e.target.value)}
        className="w-full border p-2 rounded"
      />

      <button
        onClick={handleSave}
        className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
      >
        Save Credentials
      </button>

      {saved && (
        <p className="text-green-600">Credentials saved successfully!</p>
      )}
    </div>
  );
}
