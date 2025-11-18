import { connectToDB } from "../../../lib/ConnectToDB";
import Subreddit from "../../../models/Subreddit";

// GET ALL SUBREDDITS
export async function GET() {
  try {
    await connectToDB();
    const subs = await Subreddit.find().sort({ createdAt: -1 });

    return Response.json({ success: true, data: subs });
  } catch (err) {
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}

// CREATE SUBREDDIT
export async function POST(req) {
  try {
    await connectToDB();
    const body = await req.json();

    const { name, url } = body;

    console.log(body)
    if (!name || !url) {
      return Response.json(
        { success: false, message: "Name and URL are required" },
        { status: 400 }
      );
    }

    const newSub = await Subreddit.create({ name, url });

    return Response.json({ success: true, data: newSub });
  } catch (err) {
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
