import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { subreddit } = await request.json();

  if (!subreddit) {
    return NextResponse.json(
      { error: "Subreddit is required" },
      { status: 400 }
    );
  }
  console.log("Fetching RSS feed for subreddit:", subreddit);
  // check if url ends with /, if so remove it
  const cleanedSubreddit = subreddit.endsWith("/")
    ? subreddit.slice(0, -1)
    : subreddit;

  const rssUrl = `${cleanedSubreddit}/top/.rss?t=day`;
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(
    rssUrl
  )}`;

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `Failed to fetch RSS feed: ${response.statusText}`
      );
    }
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "An unknown error occurred";
    return NextResponse.json(
      { error: "Failed to fetch and parse RSS feed", details: message },
      { status: 500 }
    );
  }
}
