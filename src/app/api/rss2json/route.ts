import { NextResponse } from "next/server";
import Parser from "rss-parser";

const parser = new Parser();

// ---UTIL: extract all images from HTML---
function extractImages(html: string): string[] {
  if (!html) return [];
  const imgRegex = /<img[^>]+src="([^">]+)"/g;
  const images: string[] = [];
  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    images.push(match[1]);
  }
  return images;
}

// ---UTIL: convert HTML → clean text---
function cleanText(html: string): string {
  if (!html) return "";

  // remove tables entirely
  html = html.replace(/<table[\s\S]*?<\/table>/gi, "");

  // remove links
  html = html.replace(/<a[^>]*>(.*?)<\/a>/gi, "$1");

  // replace <br> with newline
  html = html.replace(/<br\s*\/?>/gi, "\n");

  // remove all tags
  html = html.replace(/<[^>]+>/g, "");

  // trim excessive line breaks
  html = html.replace(/\n{2,}/g, "\n");

  return html.trim();
}

export async function POST(request: Request) {
  try {
    const { subreddit } = await request.json();

    if (!subreddit) {
      return NextResponse.json(
        { error: "Subreddit is required" },
        { status: 400 }
      );
    }

    // remove trailing slash
    const cleaned = subreddit.endsWith("/")
      ? subreddit.slice(0, -1)
      : subreddit;

    const rssUrl = `${cleaned}/new/.rss`;

    const response = await fetch(rssUrl);

    if (!response.ok) {
      throw new Error(`Failed to fetch RSS (${response.status})`);
    }

    const xml = await response.text();

    // parse
    const feed = await parser.parseString(xml);

    // transform each post
    const structured = feed.items.map((item: any) => {
      const content = item.content || item["content:encoded"] || "";
      const description = item.contentSnippet || item.description || "";
      const contentToUse =
        content.length > description.length ? content : description;

      const allImages = extractImages(content);
      const thumbnail = item.thumbnail || allImages[0] || null;

      return {
        title: item.title || "",
        link: item.link || "",
        author: item.author || "",
        published: item.pubDate || "",
        thumbnail,
        images: allImages,
        contentText: contentToUse,
      };
    });

    return NextResponse.json({ data: structured, status: 200, success: true });
  } catch (err: any) {
    console.error("RSS backend error:", err);
    return NextResponse.json(
      {
        error: "Failed to fetch & parse RSS",
        details: err.message || "Unknown error",
        success: false,
      },
      { status: 500 }
    );
  }
}
