import { NextResponse } from "next/server";
import { FormData, File } from "undici";
import { downloadShort } from "../../../server/downloadShort";

export const runtime = "nodejs";

export async function POST(req) {
    try {
        const { youtubeUrl, caption } = await req.json();
        console.log("[upload-short] downloading short…");

        const videoBuffer = await downloadShort(youtubeUrl);
        console.log("[upload-short] buffer size:", videoBuffer.length);

        const form = new FormData();
        form.append("access_token", process.env.FB_PAGE_TOKEN);
        form.append("description", caption);
        form.append(
            "fbuploader_video_file_chunk",
            new File([videoBuffer], "short.mp4", { type: "video/mp4" })
        );

        console.log("[upload-short] uploading to Facebook…");

        const fbRes = await fetch(
            `https://graph-video.facebook.com/v24.0/${process.env.FB_PAGE_ID}/videos`,
            { method: "POST", body: form }
        );

        const fbData = await fbRes.json();
        console.log("[upload-short] FB response:", fbData);

        return NextResponse.json({ success: true, data: fbData });
    } catch (err) {
        console.error("[upload-short] ERROR:", err);
        return NextResponse.json({ error: String(err) }, { status: 500 });
    }
}
