import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        console.log("[uploadVideo] Received POST request");

        const formData = await req.formData();
        console.log("[uploadVideo] formData keys:", [...formData.keys()]);

        const caption = formData.get("caption") || "";
        console.log("[uploadVideo] caption:", caption);

        const videoFile = formData.get("video");
        console.log("[uploadVideo] videoFile type:", videoFile.type, "name:", videoFile.name);

        if (!videoFile) {
            return NextResponse.json({ error: "No video" }, { status: 400 });
        }

        const buffer = Buffer.from(await videoFile.arrayBuffer());
        console.log("[uploadVideo] buffer length:", buffer.length);

        const PAGE_ID = process.env.FB_PAGE_ID;
        const PAGE_TOKEN = process.env.FB_PAGE_TOKEN;

        console.log("[uploadVideo] PAGE_ID:", PAGE_ID, "PAGE_TOKEN(masked):", PAGE_TOKEN.slice(0, 4) + "...");

        // ---------------------------
        // STEP 1: START upload
        // ---------------------------
        console.log("[uploadVideo] Starting upload session");

        const startRes = await fetch(
            `https://graph-video.facebook.com/v24.0/${PAGE_ID}/videos?access_token=${PAGE_TOKEN}`,
            {
                method: "POST",
                body: new URLSearchParams({
                    upload_phase: "start",
                    file_size: buffer.length.toString(),
                }),
            }
        );

        console.log("[uploadVideo] startRes status:", startRes.status);
        const startData = await startRes.json();
        console.log("[uploadVideo] startData:", startData);

        const sessionId = startData.upload_session_id;
        const videoId = startData.video_id;

        let startOffset = parseInt(startData.start_offset);
        let endOffset = parseInt(startData.end_offset);

        console.log("[uploadVideo] sessionId:", sessionId, "videoId:", videoId, "startOffset:", startOffset, "endOffset:", endOffset);

        // ---------------------------
        // STEP 2: LOOP UPLOAD CHUNKS
        // ---------------------------
        while (startOffset < endOffset) {
            console.log(`[uploadVideo] Uploading chunk ${startOffset} → ${endOffset}`);

            const chunk = buffer.slice(startOffset, endOffset);

            const form = new FormData();
            form.append("upload_phase", "transfer");
            form.append("upload_session_id", sessionId);
            form.append("start_offset", startOffset.toString());
            form.append("video_file_chunk", new Blob([chunk]));

            const transferRes = await fetch(
                `https://graph-video.facebook.com/v24.0/${PAGE_ID}/videos?access_token=${PAGE_TOKEN}`,
                {
                    method: "POST",
                    body: form,
                }
            );

            const transferData = await transferRes.json();
            console.log("[uploadVideo] transferData:", transferData);

            // update offsets
            startOffset = parseInt(transferData.start_offset);
            endOffset = parseInt(transferData.end_offset);
        }

        // ---------------------------
        // STEP 3: FINISH upload
        // ---------------------------
        console.log("[uploadVideo] Finishing upload");

        const finishForm = new FormData();
        finishForm.append("upload_phase", "finish");
        finishForm.append("upload_session_id", sessionId);
        finishForm.append("description", caption);

        const finishRes = await fetch(
            `https://graph-video.facebook.com/v24.0/${PAGE_ID}/videos?access_token=${PAGE_TOKEN}`,
            { method: "POST", body: finishForm }
        );

        const finishData = await finishRes.json();
        console.log("[uploadVideo] finishData:", finishData);

        return NextResponse.json({
            success: true,
            videoId,
            finishData,
        });
    } catch (err) {
        console.error("[uploadVideo] ERROR:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
