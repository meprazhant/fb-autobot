import { Innertube, Platform } from 'youtubei.js';

// Shim a JS evaluator for deciphering YouTube URLs
Platform.shim.eval = async (data, env) => {
    const properties = [];
    if (env.n) properties.push(`n: exportedVars.nFunction("${env.n}")`);
    if (env.sig) properties.push(`sig: exportedVars.sigFunction("${env.sig}")`);

    const code = `${data.output}\nreturn { ${properties.join(", ")} }`;
    return new Function(code)();
};

// Extract video ID from any YouTube URL
function extractVideoId(url) {
    const regex = /(?:youtu\.be\/|youtube\.com\/(?:shorts\/|watch\?v=|embed\/|v\/))([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    if (!match) throw new Error("Invalid YouTube URL");
    return match[1];
}

export async function downloadShort(youtubeUrl) {
    const youtube = await Innertube.create();
    const videoId = extractVideoId(youtubeUrl);

    const shortInfo = await youtube.getShortsVideoInfo(videoId);

    if (!shortInfo.streaming_data || !shortInfo.streaming_data.formats) {
        throw new Error("No streaming data found");
    }

    // Pick a video+audio mp4 format
    const format = shortInfo.streaming_data.formats.find(
        f => f.mime_type.includes("video/mp4") && f.has_audio
    );

    if (!format) throw new Error("No compatible mp4 format found");

    console.log("[downloadShort] Selected format:", format.quality_label, format.mime_type);

    // Use the built-in download method with the format object
    const stream = await shortInfo.download({ format: "mp4" });

    const chunks = [];
    for await (const chunk of stream) {
        chunks.push(Buffer.from(chunk));
    }

    return Buffer.concat(chunks);
}
