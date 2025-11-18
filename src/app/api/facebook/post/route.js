
export async function POST(req) {
  console.log("[FB POST] Handler start");

  try {
    const payload = await req.json();
    console.log("[FB POST] Parsed request body:", payload);

    const { imageUrl = [], caption = "", fbPageId,
      fbPageToken } = payload;



    console.log("CREDS", fbPageId, fbPageToken);

    const PAGE_TOKEN = fbPageToken;
    const PAGE_ID = fbPageId;

    const maskedToken = PAGE_TOKEN ? `***${PAGE_TOKEN.slice(-4)}` : null;
    console.log("[FB POST] PAGE_ID:", PAGE_ID);
    console.log("[FB POST] PAGE_TOKEN present:", !!PAGE_TOKEN, "masked:", maskedToken);

    if (!PAGE_ID || !PAGE_TOKEN) {
      console.log("[FB POST] Missing PAGE_ID or PAGE_TOKEN -> returning 500");
      return Response.json(
        { error: "Missing Facebook token or page ID" },
        { status: 500 }
      );
    }

    /* ---------------------------------------------------
      CASE 1: NO IMAGES → POST CAPTION ONLY
    --------------------------------------------------- */
    if (imageUrl.length === 0) {
      console.log("[FB POST] CASE 1: No images. Posting caption only:", caption);

      const feedUrl = `https://graph.facebook.com/v20.0/${PAGE_ID}/feed`;
      console.log("[FB POST] POST to:", feedUrl);

      const feedRes = await fetch(feedUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          message: caption,
          access_token: PAGE_TOKEN,
        }),
      });

      console.log("[FB POST] feedRes status:", feedRes.status);
      const data = await feedRes.json();
      console.log("[FB POST] feedRes json:", data);

      return Response.json({ success: true, data, type: 1 });
    }

    /* ---------------------------------------------------
      CASE 2: ONE IMAGE → NORMAL PHOTO POST
    --------------------------------------------------- */
    if (imageUrl.length === 1) {
      console.log("[FB POST] CASE 2: Single image. URL:", imageUrl[0], "caption:", caption);

      try {
        const url = `https://graph.facebook.com/v24.0/${PAGE_ID}/photos`;
        const params = {
          url: imageUrl[0],
          message: caption || "",
          access_token: PAGE_TOKEN,
        };

        console.log("[FB POST] POST to:", url, "with params:", params);

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(params),
        });

        console.log("[FB POST] photo post status:", res.status);
        const resData = await res.json();
        console.log("[FB POST] photo post response:", resData);

        return Response.json({
          success: true,
          data: resData,
          type: 2,
        });
      } catch (error) {
        console.error("[FB POST] Error during single-image upload:", error?.message || error);
        return Response.json(
          { error: "Single image upload failed", detail: error?.message || error },
          { status: 500 }
        );
      }
    }

    /* ---------------------------------------------------
      CASE 3: MULTIPLE IMAGES → UNPUBLISHED UPLOAD FIRST
    --------------------------------------------------- */
    console.log("[FB POST] CASE 3: Multiple images count:", imageUrl.length);

    const uploadedIds = [];

    for (let i = 0; i < imageUrl.length; i++) {
      const img = imageUrl[i];
      console.log(`[FB POST] Uploading image ${i}:`, img);

      const uploadUrl = `https://graph.facebook.com/v20.0/${PAGE_ID}/photos`;
      const uploadRes = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          url: img,
          published: "false",
          access_token: PAGE_TOKEN,
        }),
      });

      console.log(`[FB POST] upload response status for image ${i}:`, uploadRes.status);
      const uploadData = await uploadRes.json();
      console.log(`[FB POST] upload response json for image ${i}:`, uploadData);

      if (!uploadData.id) {
        console.error("[FB POST] Image upload failed for image", i, "response:", uploadData);
        return Response.json(
          { error: "Image upload failed", detail: uploadData },
          { status: 500 }
        );
      }

      uploadedIds.push(uploadData.id);
      console.log(`[FB POST] Uploaded image ${i} id:`, uploadData.id);
    }

    console.log("[FB POST] All uploaded IDs:", uploadedIds);

    // Build attached_media array
    const bodyParams = new URLSearchParams({
      message: caption,
      access_token: PAGE_TOKEN,
    });

    uploadedIds.forEach((id, index) => {
      const field = `attached_media[${index}]`;
      const value = JSON.stringify({ media_fbid: id });
      bodyParams.append(field, value);
      console.log(`[FB POST] appended ${field} =>`, value);
    });

    // Create final post
    const finalUrl = `https://graph.facebook.com/v20.0/${PAGE_ID}/feed`;
    console.log("[FB POST] Creating final post at:", finalUrl, "body params keys:", [...bodyParams.keys()]);

    const finalPost = await fetch(finalUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: bodyParams,
    });

    console.log("[FB POST] final post status:", finalPost.status);
    const finalData = await finalPost.json();
    console.log("[FB POST] final post response:", finalData);

    return Response.json({ success: true, data: finalData, type: 3 });
  } catch (err) {
    console.error("[FB POST] Unexpected server error:", err);
    return Response.json(
      { error: "Unexpected server error", detail: err?.message || err },
      { status: 500 }
    );
  }
}
