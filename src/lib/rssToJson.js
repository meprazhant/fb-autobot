import xml2js from "xml2js";

/**
 * Convert RSS/Atom feed URL to JSON (Reddit-friendly)
 * @param {string} rssUrl
 * @returns {Promise<Object>}
 */
export default async function rssToJson(rssUrl) {
    try {
        const res = await fetch(rssUrl, {
            headers: {
                "User-Agent": "Mozilla/5.0 RedditFeedBot",
            },
        });

        const xml = await res.text();

        const parser = new xml2js.Parser({ explicitArray: false });
        const parsed = await parser.parseStringPromise(xml);

        // Detect RSS or Atom
        const isAtom = parsed.feed !== undefined;
        const isRss = parsed.rss !== undefined;

        if (isAtom) {
            return atomToJson(parsed, rssUrl);
        } else if (isRss) {
            return rssToJsonFormatted(parsed, rssUrl);
        } else {
            throw new Error("Unknown feed format");
        }
    } catch (err) {
        console.error("RSS Parse Error:", err);
        return { status: "error", message: err.message };
    }
}
