"use server";

import { generateFacebookPostText } from "@/ai/flows/generate-facebook-post-text";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const generatePostSchema = z.object({
  redditPostTitle: z.string().min(1, "Post title cannot be empty."),
});

export async function generatePostAction(redditPostTitle: string) {
  const validation = generatePostSchema.safeParse({ redditPostTitle });

  if (!validation.success) {
    return { success: false, error: "Invalid input." };
  }

  try {
    const result = await generateFacebookPostText({ redditPostTitle });
    return { success: true, post: result.facebookPostText };
  } catch (error) {
    console.error("AI Generation Error:", error);
    return {
      success: false,
      error: "Failed to generate post. Please try again.",
    };
  }
}

export async function addSubredditAction(prevState: any, formData: FormData) {
  const schema = z.object({
    name: z.string().min(1),
    url: z.string().min(1),
  });
  const validatedFields = schema.safeParse({
    name: formData.get("name"),
    url: formData.get("url"),
  });

  if (!validatedFields.success) {
    return { message: "All fields are required." };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/subreddits`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedFields.data),
      }
    );

    if (!res.ok) {
      return { message: "Failed to add subreddit." };
    }

    revalidatePath("/subreddits");
    return { message: "Subreddit added successfully." };
  } catch (e) {
    return { message: "Failed to add subreddit." };
  }
}
