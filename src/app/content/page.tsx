import Image from "next/image";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThumbsUp, MessageSquare, Share2 } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const posts = [
  {
    id: 1,
    title: "Exploring the new frontiers of Web Development",
    description: "A deep dive into the latest frameworks and technologies shaping the future of the web. From server components to edge computing, we cover it all.",
    image: PlaceHolderImages[0],
    likes: 120,
    comments: 45,
    shares: 12,
  },
  {
    id: 2,
    title: "The Art of Minimalist Design in Modern Architecture",
    description: "Discover how 'less is more' is influencing building design. This post showcases stunning examples of minimalist architecture from around the globe.",
    image: PlaceHolderImages[1],
    likes: 256,
    comments: 88,
    shares: 34,
  },
  {
    id: 3,
    title: "A Weekend Getaway to the Serene Mountains",
    description: "Follow our journey into the mountains, where tranquility meets breathtaking landscapes. Your guide to planning the perfect escape from the city.",
    image: PlaceHolderImages[2],
    likes: 310,
    comments: 102,
    shares: 55,
  },
  {
    id: 4,
    title: "Capturing the City's Pulse: A Night Photography Guide",
    description: "Learn the techniques for stunning night photography. We share tips on camera settings, locations, and capturing the vibrant energy of the city after dark.",
    image: PlaceHolderImages[3],
    likes: 189,
    comments: 67,
    shares: 23,
  },
];

export default function ContentPage() {
  return (
    <>
      <PageHeader
        title="Content"
        description="Manage your published posts and their performance."
      >
        <Button>Create New Post</Button>
      </PageHeader>
      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Card key={post.id} className="flex flex-col">
            <CardHeader>
              <div className="aspect-[4/3] relative mb-4">
                <Image
                  src={post.image.imageUrl}
                  alt={post.image.description}
                  fill
                  className="rounded-md object-cover"
                  data-ai-hint={post.image.imageHint}
                />
              </div>
              <CardTitle>{post.title}</CardTitle>
              <CardDescription className="line-clamp-2">{post.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow"></CardContent>
            <CardFooter className="flex justify-between items-center text-sm text-muted-foreground">
              <div className="flex gap-4">
                <div className="flex items-center gap-1">
                  <ThumbsUp className="h-4 w-4" />
                  <span>{post.likes}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  <span>{post.comments}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Share2 className="h-4 w-4" />
                  <span>{post.shares}</span>
                </div>
              </div>
              <Button variant="secondary" size="sm">
                View
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </>
  );
}
