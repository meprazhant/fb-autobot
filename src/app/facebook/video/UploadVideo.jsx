"use client";

import { useState } from "react";

export default function UploadVideoForm() {
  const [video, setVideo] = useState(null);
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState(null);

  const upload = async (e) => {
    e.preventDefault();
    if (!video) return alert("Select a video");

    setLoading(true);

    const form = new FormData();
    form.append("video", video);
    form.append("caption", caption);

    const result = await fetch("/api/uploadVideo", {
      method: "POST",
      body: form,
    }).then((r) => r.json());

    setRes(result);
    setLoading(false);
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      <form className="flex flex-col gap-4" onSubmit={upload}>
        <input
          type="file"
          accept="video/*"
          onChange={(e) => setVideo(e.target.files[0])}
        />
        <textarea
          placeholder="Caption..."
          className="border p-2 rounded"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        <button
          className="bg-blue-600 text-white p-2 rounded"
          disabled={loading}
        >
          {loading ? "Uploading..." : "Upload Video"}
        </button>
      </form>

      {res && (
        <div className="mt-4 bg-gray-100 p-3 rounded">
          <pre>{JSON.stringify(res, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
