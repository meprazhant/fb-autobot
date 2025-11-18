"use client";

import { useState } from "react";

export default function UploadShortPage() {
    const [youtubeUrl, setYoutubeUrl] = useState("");
    const [caption, setCaption] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleUpload() {
        setLoading(true);

        const res = await fetch("/api/upload-short", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ youtubeUrl, caption })
        });

        const data = await res.json();
        setLoading(false);

        alert(JSON.stringify(data, null, 2));
    }

    return (
        <div className="p-6 space-y-4">
            <input
                className="border p-2 w-full"
                placeholder="Paste YouTube Shorts URL"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
            />

            <textarea
                className="border p-2 w-full"
                placeholder="Caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
            />

            <button
                className="px-4 py-2 bg-blue-600 text-white rounded"
                onClick={handleUpload}
                disabled={loading}
            >
                {loading ? "Uploading…" : "Upload to Facebook"}
            </button>
        </div>
    );
}
