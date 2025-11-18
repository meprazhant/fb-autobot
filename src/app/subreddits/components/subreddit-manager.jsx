"use client";

import React, { useState, useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { generatePostAction, addSubredditAction } from "../actions";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { List, ListItem } from "@/components/ui/list";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { AlertCircle, Bot, Sparkles, Clipboard, Check } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormField,
  FormMessage,
} from "@/components/ui/form";

import { useToast } from "@/hooks/use-toast";

// ==================== Helper: parse HTML content from reddit feed ====================
// This will extract images and paragraph text from the HTML string inside `content` or `description`.
export function parseRedditContent(html) {
  if (!html) return { images: [], text: "" };

  try {
    const doc = new DOMParser().parseFromString(html, "text/html");

    // Images
    const imgs = Array.from(doc.querySelectorAll("img")).map((i) => i.src);

    // Paragraph text (use p tags that contain substantial content)
    const pTags = Array.from(doc.querySelectorAll("p"))
      .map((p) => p.textContent && p.textContent.trim())
      .filter(Boolean);

    // If no p tags found, fall back to extracting textContent from the body
    const text = pTags.length
      ? pTags.join("\n\n")
      : doc.body.textContent?.trim() || "";

    return { images: imgs, text };
  } catch (e) {
    console.error("parseRedditContent error", e);
    return { images: [], text: "" };
  }
}

// ==================== Subreddit Form ====================
const subredditFormSchema = z.object({
  name: z.string().min(2),
  url: z.string().min(2),
});

function SubredditForm({ onSubredditAdded }) {
  const form = useForm({
    resolver: zodResolver(subredditFormSchema),
    defaultValues: { name: "", url: "" },
  });

  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const onSubmit = (values) => {
    startTransition(async () => {
      const fd = new FormData();
      fd.append("name", values.name);
      fd.append("url", values.url);

      const result = await addSubredditAction(null, fd);

      if (result?.message?.toLowerCase().includes("success")) {
        toast({ title: "Subreddit added", description: result.message });
        form.reset();
        onSubredditAdded();
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result?.message || "An error occurred.",
        });
      }
    });
  };

  return (
    <Card className="shadow-sm border">
      <CardHeader>
        <CardTitle>Add Subreddit</CardTitle>
        <CardDescription>
          Add subreddits to automatically fetch Reddit posts.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reddit Name</FormLabel>
                  <FormControl>
                    <Input placeholder="r/example_user" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subreddit URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://www.reddit.com/r/example_subreddit"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button className="w-full" disabled={isPending}>
              {isPending ? "Adding..." : "Add Subreddit"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

// ==================== AI Post Generator (kept inside file) ====================
function PostGenerator({ postTitle }) {
  const [isPending, startTransition] = useTransition();
  const [generatedPost, setGeneratedPost] = useState("");
  const [error, setError] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const handleGenerate = () => {
    startTransition(async () => {
      setGeneratedPost("");
      setError("");

      try {
        const result = await generatePostAction(postTitle);
        if (result?.success) setGeneratedPost(result.post);
        else setError(result?.error || "Failed to generate post.");
      } catch (e) {
        setError(e.message || "Failed to generate post.");
      }
    });
  };

  const copyText = () => {
    if (!generatedPost) return;
    navigator.clipboard.writeText(generatedPost);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1700);
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="flex items-center gap-2">
        <Button onClick={handleGenerate} disabled={isPending} size="sm">
          <Sparkles className="mr-2 h-4 w-4" />
          {isPending ? "Generating..." : "Generate FB Post"}
        </Button>

        <Button
          onClick={copyText}
          variant="ghost"
          size="sm"
          disabled={!generatedPost}
        >
          {isCopied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Clipboard className="h-4 w-4" />
          )}
        </Button>
      </div>

      {generatedPost && (
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex-row items-center gap-2">
            <Bot className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm">AI Generated Post</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{generatedPost}</p>
          </CardContent>
        </Card>
      )}

      {error && <p className="text-red-500 text-sm">{error}</p>}
    </div>
  );
}

// ==================== Main Manager (Accordion with modern previews) ====================
export default function SubredditManager() {
  const [subreddits, setSubreddits] = useState([]);
  const [selectedSubreddit, setSelectedSubreddit] = useState(null);
  const [posts, setPosts] = useState([]);

  const [isLoadingSubreddits, setIsLoadingSubreddits] = useState(true);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [error, setError] = useState("");

  const fetchSubreddits = async () => {
    setIsLoadingSubreddits(true);
    try {
      const res = await fetch("/api/subreddits");
      const data = await res.json();
      if (data?.success) setSubreddits(data.data || []);
      else throw new Error(data?.error || "Failed to load subreddits");
    } catch (e) {
      console.error(e);
      setError("Failed to load subreddits.");
    } finally {
      setIsLoadingSubreddits(false);
    }
  };

  useEffect(() => {
    fetchSubreddits();
  }, []);

  const handleSelect = async (sub) => {
    setSelectedSubreddit(sub);

    setIsLoadingPosts(true);
    setPosts([]);
    setError("");

    try {
      const res = await fetch("/api/rss2json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subreddit: sub.url }),
      });

      const data = await res.json();
      if (data?.success === true) setPosts(data.data || []);
      else throw new Error(data?.message || "Failed to fetch posts");
    } catch (e) {
      console.error(e);
      setError(`Failed to fetch posts: ${e.message}`);
    } finally {
      setIsLoadingPosts(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-3">
      {/* Left Section */}
      <div className="lg:col-span-1 space-y-8">
        <SubredditForm onSubredditAdded={fetchSubreddits} />

        <Card>
          <CardHeader>
            <CardTitle>Your Subreddits</CardTitle>
            <CardDescription>
              Select a subreddit to load its posts.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {isLoadingSubreddits ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <List>
                {!!subreddits &&
                  subreddits.map((s) => (
                    <ListItem
                      key={s._id}
                      onClick={() => handleSelect(s)}
                      active={selectedSubreddit?._id === s._id}
                      className="flex justify-between items-center cursor-pointer"
                    >
                      <div>
                        <span className="font-semibold">r/{s.subreddit}</span>
                        <div className="text-xs text-muted-foreground">
                          {s.name}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">Open</div>
                    </ListItem>
                  ))}
              </List>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Right Section */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Reddit Posts</CardTitle>
            <CardDescription>
              {selectedSubreddit
                ? `Posts from r/${selectedSubreddit.name}`
                : "Select a subreddit first"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {isLoadingPosts ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : posts.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {posts.map((p, idx) => {
                  const parsed = parseRedditContent(
                    p.content || p.description || ""
                  );

                  return (
                    <AccordionItem key={idx} value={`item-${idx}`}>
                      <AccordionTrigger>
                        <div className="flex items-center gap-3 w-full">
                          {/* Thumbnail small */}
                          <div className="w-14 h-14 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                            {parsed.images?.[0] ? (
                              <img
                                src={parsed.images[0]}
                                alt={p.title}
                                className="w-full h-full object-cover"
                              />
                            ) : p.thumbnail ? (
                              <img
                                src={p.thumbnail}
                                alt="thumb"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                                No Image
                              </div>
                            )}
                          </div>

                          <div className="text-left flex-1 min-w-0">
                            <p className="font-semibold truncate">{p.title}</p>
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              by {p.author} •{" "}
                              {new Date(p.published).toLocaleString()}
                            </p>
                          </div>

                          <div className="text-xs text-muted-foreground">
                            {p.categories?.[0] || ""}
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent>
                        <div className="grid gap-4 md:grid-cols-3">
                          {/* Left: large image */}
                          <div className="md:col-span-1">
                            {parsed.images?.[0] ? (
                              <img
                                src={parsed.images[0]}
                                alt={p.title}
                                className="w-full h-56 object-cover rounded-md"
                              />
                            ) : p.thumbnail ? (
                              <img
                                src={p.thumbnail}
                                alt={p.title}
                                className="w-full h-56 object-cover rounded-md"
                              />
                            ) : (
                              <div className="w-full h-56 rounded-md bg-muted flex items-center justify-center text-muted-foreground">
                                No Image
                              </div>
                            )}

                            {/* small meta */}
                            <div className="mt-3 text-xs text-muted-foreground">
                              <div>Submitted by {p.author}</div>
                              <div className="mt-1">
                                {new Date(p.published).toLocaleString()}
                              </div>
                              <div className="mt-1">
                                <a
                                  href={p.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="underline"
                                >
                                  Open on Reddit
                                </a>
                              </div>
                            </div>
                          </div>

                          {/* Right: text + images grid + actions */}
                          <div className="md:col-span-2">
                            {/* Cleaned text */}
                            {parsed.text ? (
                              <div className="prose max-w-none mb-3 text-sm whitespace-pre-line">
                                {parsed.text}
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground">
                                No description available.
                              </div>
                            )}

                            {/* Additional images grid */}
                            {parsed.images && parsed.images.length > 1 && (
                              <div className="grid grid-cols-3 gap-2 mb-3">
                                {parsed.images.slice(1, 7).map((img, i) => (
                                  <img
                                    key={i}
                                    src={img}
                                    className="h-28 w-full object-cover rounded-md"
                                    alt={`img-${i}`}
                                  />
                                ))}
                              </div>
                            )}

                            {/* Actions: generate post (AI), copy link, etc. */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <PostGenerator postTitle={p.title} />
                              </div>

                              <div className="flex items-center gap-2">
                                <Button asChild size="sm">
                                  <a
                                    href={p.link}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    Open Reddit
                                  </a>
                                </Button>

                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    navigator.clipboard.writeText(p.link)
                                  }
                                >
                                  Copy Link
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>

                        <CardFooter className="mt-3" />
                      </AccordionContent>
                    </AccordionItem>
                  );
                })}
              </Accordion>
            ) : (
              <div className="text-center text-muted-foreground py-10">
                {selectedSubreddit
                  ? "No posts found."
                  : "No subreddit selected."}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
