"use client";

import { useState } from "react";
import { getCredential } from "../../lib/Credentials";

export default function FacebookPostPage() {
    const [caption, setCaption] = useState("");
    const [images, setImages] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const { fbPageId, fbPageToken } = getCredential();

    const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    // Helper to upload ONE image to IMGBB
    const uploadToImgbb = async (file) => {
        const form = new FormData();
        form.append("image", file);

        const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, {
            method: "POST",
            body: form,
        });

        const json = await res.json();
        if (!json.success) throw new Error("IMGBB upload failed");

        return json.data.url;
    };

    const handleImageUpload = (e) => {
        const files = e.target.files ? Array.from(e.target.files) : [];
        setImages(files);

        const previewUrls = files.map((f) => URL.createObjectURL(f));
        setPreviews(previewUrls);
    };

    const handleSubmit = async () => {
        setLoading(true);
        setResult(null);

        try {
            const uploadedUrls = [];

            // Upload images to IMGBB
            for (const file of images) {
                const url = await uploadToImgbb(file);
                uploadedUrls.push(url);
            }

            // Send caption + image URLs to backend
            const res = await fetch("/api/facebook/post", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    caption,
                    imageUrl: uploadedUrls,
                    fbPageId,
                    fbPageToken,
                }),
            });

            const json = await res.json();
            setResult(json);
        } catch (err) {
            setResult({ error: err.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-xl mx-auto space-y-4">
            <h1 className="text-2xl font-semibold">Facebook Auto Post</h1>

            {/* Caption */}
            <textarea
                placeholder="Write a caption..."
                className="w-full p-3 border rounded-md"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
            />

            {/* Image Input */}
            <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
            />

            {/* Previews */}
            {previews.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                    {previews.map((src, i) => (
                        <img
                            key={i}
                            src={src}
                            className="w-full h-24 object-cover rounded-md border"
                        />
                    ))}
                </div>
            )}

            {/* Submit Button */}
            <button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-md w-full"
            >
                {loading ? "Posting..." : "Post to Facebook"}
            </button>

            {/* Result */}
            {result && (
                <div className="mt-4 p-3 border rounded-md bg-gray-50">
                    <pre className="text-sm">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                </div>
            )}
        </div>
    );
}
