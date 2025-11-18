"use client";
import { useEffect, useState, useRef } from "react";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Clock, MoreHorizontal, Rss } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { generateFacebookPostText } from "@/ai/flows/generate-facebook-post-text";
import { z } from "zod";
import { getCredential } from "../../lib/Credentials";

// ----- Utilities -----
function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
}

// Extract images and caption from HTML string
function parseHtmlContent(html) {
  if (!html) return { images: [], caption: "" };
  if (typeof window === "undefined") return { images: [], caption: "" };

  const doc = new DOMParser().parseFromString(html, "text/html");

  // --- Extract all image URLs ---
  const urls = [
    ...Array.from(doc.querySelectorAll("img"), (img) => img.src),
    ...Array.from(doc.querySelectorAll("a"), (a) =>
      /\.(jpe?g|png|gif|webp)$/i.test(a.href) ? a.href : null
    ).filter(Boolean),
  ];

  // --- Remove duplicates by core image ID ---
  const unique = new Map();
  urls.forEach((url) => {
    const id = extractImageId(url);
    if (!unique.has(id)) unique.set(id, url);
  });
  const images = Array.from(unique.values());

  // --- Extract text content as caption ---
  let caption = doc.body.textContent?.trim() || "";

  // Remove [link], [comments], and extra whitespace
  caption = caption.replace(/\[link\]|\[comments\]/gi, "").trim();

  return { images, caption };
}

// --- Helper to extract unique image ID from URL ---
function extractImageId(url) {
  try {
    const parsedUrl = new URL(url);
    const parts = parsedUrl.pathname.split("/");
    const lastSegment = parts[parts.length - 1];
    const match = lastSegment.match(
      /^([a-z0-9]+)(?:\.(?:jpe?g|png|gif|webp))?$/i
    );
    return match ? match[1] : lastSegment;
  } catch {
    return url;
  }
}

// ----- Post Card -----
function PostCard({ post }) {
  const { images, caption } = parseHtmlContent(post.contentText);
  const [isShared, setIsShared] = useState(false);
  const [posting, setPosting] = useState(false);

  const generatePostSchema = z.object({
    redditPostTitle: z.string().min(1, "Post title cannot be empty."),
  });
  const { fbPageId, fbPageToken } = getCredential();

  async function generateAICaption(text) {
    const validation = generatePostSchema.safeParse({ redditPostTitle: text });
    if (!validation.success) return { success: false, error: "Invalid input." };

    try {
      const result = await generateFacebookPostText({ redditPostTitle: text });
      return { success: true, post: result.facebookPostText };
    } catch (error) {
      console.error("AI Generation Error:", error);
      return { success: false, error: "Failed to generate post." };
    }
  }

  useEffect(() => {
    const sharedPosts = JSON.parse(localStorage.getItem("sharedPosts") || "[]");
    if (sharedPosts.includes(post.guid)) setIsShared(true);
  }, [post.guid]);

  const handleShare = async () => {
    setPosting(true);
    const res = await generateAICaption(post.title);
    const captionData = `${post.title}\n\n${res.success ? res.post : ""}`;

    const response = await fetch("/api/facebook/post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caption: captionData,
        imageUrl: images,
        fbPageId,
        fbPageToken,
      }),
    });

    const data = await response.json();
    setPosting(false);

    if (data.success) {
      setIsShared(true);
      const sharedPosts = JSON.parse(
        localStorage.getItem("sharedPosts") || "[]"
      );
      if (!sharedPosts.includes(post.guid)) {
        sharedPosts.push(post.guid);
        localStorage.setItem("sharedPosts", JSON.stringify(sharedPosts));
      }
      alert("Post shared successfully!");
    } else {
      alert("Failed to share post: " + (data.error || "Unknown error"));
    }
  };

  const getGridClass = (count) => {
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-2";
    if (count >= 3) return "grid-cols-2 grid-rows-2";
    return "";
  };

  const gridClass = getGridClass(images.length);
  const getItemClass = (index, count) =>
    count >= 3 && index === 0 ? "row-span-2" : "";

  return (
    <Card className="flex flex-col overflow-hidden w-full max-w-lg mx-auto">
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar className="w-10 h-10 border">
            <AvatarFallback>
              {post.author.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold">{post.author}</p>
              <span className="text-xs text-muted-foreground">
                in r/{post.subreddit}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{timeAgo(post.published)}</span>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="w-8 h-8">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <a href={post.link} target="_blank" rel="noopener noreferrer">
                  View on Reddit
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem>Hide post</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mb-2 font-semibold">{post.title}</p>
        {caption && (
          <p className="mb-4 text-sm text-muted-foreground">{caption}</p>
        )}
        {images.length > 0 && (
          <div
            className={`grid ${gridClass} gap-1 rounded-md overflow-hidden aspect-[4/3]`}
          >
            {images.slice(0, 4).map((src, index) => (
              <div
                key={index}
                className={`relative ${getItemClass(index, images.length)}`}
              >
                <img
                  src={src}
                  alt={`Post image ${index + 1}`}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          variant="primary"
          disabled={isShared || posting}
          onClick={handleShare}
        >
          {posting ? "Posting..." : isShared ? "Shared" : "Share to Facebook"}
        </Button>
      </CardFooter>
    </Card>
  );
}

// ----- Sidebar -----
function SubredditSidebar({
  subreddits,
  lengthForSidebar,
  selectedSubreddit,
  onSelectSubreddit,
  isLoading,
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Subreddits</CardTitle>
        <CardDescription>Select a subreddit to view its posts.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Button
              variant={selectedSubreddit === null ? "secondary" : "ghost"}
              className="justify-start"
              onClick={() => onSelectSubreddit(null)}
            >
              <Rss className="mr-2 h-4 w-4" />
              All Posts
            </Button>
            {subreddits.map((sub, index) => (
              <Button
                key={index}
                variant={selectedSubreddit === sub.name ? "secondary" : "ghost"}
                className="justify-start"
                onClick={() => onSelectSubreddit(sub.name)}
              >
                <Avatar className="w-6 h-6 mr-2">
                  <AvatarFallback>{sub.name.substring(0, 1)}</AvatarFallback>
                </Avatar>
                r/{sub.name}
                <span className="ml-auto text-xs text-muted-foreground">
                  {lengthForSidebar.find((item) => item.name === sub.name)
                    ?.count || 0}
                </span>
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ----- Main Page -----
export default function PostsPage() {
  const [allPosts, setAllPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [subreddits, setSubreddits] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubreddit, setSelectedSubreddit] = useState(null);
  const [lengthforSidebar, setLengthForSidebar] = useState([]);

  const postsRef = useRef([]); // persistent array to dynamically update posts

  useEffect(() => {
    let isMounted = true;

    async function fetchSubredditsAndPosts() {
      setIsLoading(true);
      setError(null);
      try {
        const subredditsRes = await fetch("/api/subreddits");
        if (!subredditsRes.ok) throw new Error("Failed to load subreddits.");
        const data = await subredditsRes.json();
        if (data.success === "false")
          throw new Error(data.error || "Failed to load subreddits.");

        const fetchedSubreddits = data.data;
        setSubreddits(fetchedSubreddits);

        // progressive fetching per subreddit
        fetchedSubreddits.forEach(async (subreddit) => {
          try {
            const postsRes = await fetch("/api/rss2json", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ subreddit: subreddit.url }),
            });
            const postData = await postsRes.json();
            if (postData.success) {
              const newPosts = postData.data.map((post) => ({
                ...post,
                subreddit: subreddit.name,
              }));
              setLengthForSidebar((prev) => [
                ...prev,
                { name: subreddit.name, count: newPosts.length },
              ]);
              postsRef.current.push(...newPosts);

              // sort by published date
              postsRef.current.sort(
                (a, b) => new Date(b.published) - new Date(a.published)
              );

              if (isMounted) {
                setAllPosts([...postsRef.current]);
                console.log("AAll posts:", postsRef.current);
                setFilteredPosts(
                  selectedSubreddit
                    ? postsRef.current.filter(
                        (p) =>
                          p.subreddit.toLowerCase() ===
                          selectedSubreddit.toLowerCase()
                      )
                    : [...postsRef.current]
                );
                setIsLoading(false);
              }
            }
          } catch (err) {
            console.warn(`Failed to fetch posts for r/${subreddit.name}`, err);
          }
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error occurred");
        setIsLoading(false);
      }
    }

    fetchSubredditsAndPosts();

    return () => {
      isMounted = false;
    };
  }, [selectedSubreddit]);

  const handleSelectSubreddit = (subreddit) => {
    setSelectedSubreddit(subreddit);
    if (subreddit === null) {
      setFilteredPosts(allPosts);
    } else {
      setFilteredPosts(
        allPosts.filter(
          (p) => p.subreddit.toLowerCase() === subreddit.toLowerCase()
        )
      );
    }
  };

  return (
    <>
      <PageHeader
        title="Reddit Feed"
        description="Top posts from your saved subreddits."
      />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1">
          <SubredditSidebar
            lengthForSidebar={lengthforSidebar}
            subreddits={subreddits}
            selectedSubreddit={selectedSubreddit}
            onSelectSubreddit={handleSelectSubreddit}
            isLoading={isLoading && allPosts.length === 0} // only show skeleton if no posts yet
          />
        </div>
        <div className="md:col-span-3">
          {error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : filteredPosts.length > 0 ? (
            <div className="flex flex-col items-center gap-6">
              {filteredPosts.map((post, index) => (
                <PostCard key={index} post={post} />
              ))}
            </div>
          ) : isLoading ? (
            <div className="flex flex-col items-center gap-6">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="w-full max-w-lg mx-auto">
                  <CardHeader className="flex-row gap-4 items-center">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-2/4" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-4" />
                    <Skeleton className="aspect-[4/3] w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              {selectedSubreddit
                ? `No posts found for r/${selectedSubreddit}.`
                : "No posts found for your subreddits."}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
