"use client";
import { useEffect, useState } from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Clock } from "lucide-react";
import { z } from "zod";
import { generateFacebookPostText } from "@/ai/flows/generate-facebook-post-text";
import { feedArray } from "../../api/news/route";
import { getCredential } from "../../../lib/Credentials";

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

function PostCard({ post, enclosure, name }) {
  const images = !!post.thumbnail ? [post.thumbnail] : [enclosure.link];
  const [isShared, setIsShared] = useState(false);
  const [posting, setPosting] = useState(false);
  const { fbPageId, fbPageToken } = getCredential();

  const validationSchema = z.object({
    title: z.string().min(1),
  });

  async function generateAICaption(text) {
    const isValid = validationSchema.safeParse({ title: text });
    if (!isValid.success) return { success: false };

    try {
      const result = await generateFacebookPostText({ redditPostTitle: text });
      return { success: true, post: result.facebookPostText };
    } catch {
      return { success: false };
    }
  }

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("sharedNewsPosts") || "[]");
    if (saved.includes(post.id)) setIsShared(true);
  }, [post.id]);

  const handleShare = async () => {
    setPosting(true);

    const ai = await generateAICaption(post.title);
    const caption = `${post.title}\n\n${ai.success ? ai.post : ""}`;

    const res = await fetch("/api/facebook/post", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caption,
        imageUrl: images,
        fbPageId,
        fbPageToken,
      }),
    });

    const data = await res.json();
    setPosting(false);

    if (data.success) {
      const saved = JSON.parse(localStorage.getItem("sharedNewsPosts") || "[]");
      saved.push(post.id);
      localStorage.setItem("sharedNewsPosts", JSON.stringify(saved));
      setIsShared(true);
    }
  };

  const gridClass =
    images.length === 1
      ? "grid-cols-1"
      : images.length === 2
      ? "grid-cols-2"
      : "grid-cols-2 grid-rows-2";

  return (
    <Card className="flex flex-col w-full max-w-lg mx-auto">
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar className="w-10 h-10 border">
            <AvatarFallback>
              {name?.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="font-semibold">{name || "News"}</p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{timeAgo(post.pubDate)}</span>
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
                <a href={post.url} target="_blank" rel="noopener noreferrer">
                  View Source
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem>Hide</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent>
        <p className="mb-4 text-sm">{post.title}</p>

        {images.length > 0 && (
          <div
            className={`grid ${gridClass} gap-1 rounded-md overflow-hidden aspect-[4/3]`}
          >
            {images.slice(0, 4).map((img, i) => (
              <div key={i} className="relative">
                <img
                  src={img}
                  alt="news-img"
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
          disabled={posting || isShared}
          onClick={handleShare}
        >
          {posting ? "Posting..." : isShared ? "Shared" : "Share to Facebook"}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function NewsFeed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postSourceName, setPostSourceName] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/news?source=${postSourceName || feedArray[0].name}`
        );
        const data = await res.json();
        if (data.success) {
          setPosts(data.data.items || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [postSourceName]);

  return (
    <div className="flex md:flex-row flex-col  gap-6 p-6 w-full">
      {/* make a sidebar with the array */}
      <div className="w-64">
        <h2 className="text-lg font-semibold mb-4">News Sources</h2>
        <div className="flex flex-col gap-2">
          {feedArray.map((feed) => (
            <div
              onClick={() => {
                setPostSourceName(feed.name);
              }}
              key={feed.name}
              className={`p-3 border rounded-md hover:bg-accent hover:cursor-pointer ${
                postSourceName === feed.name ? "bg-accent" : ""
              }`}
            >
              {feed.name}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full">
        {loading ? (
          <>
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="w-full max-w-lg">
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
          </>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              enclosure={post.enclosure}
              name={postSourceName || feedArray[0].name}
            />
          ))
        )}
      </div>
    </div>
  );
}

export { feedArray };
