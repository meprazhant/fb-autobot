import { connectToDB } from "../../../../lib/ConnectToDB";
import Subreddit from "../../../../models/Subreddit";

// UPDATE SUBREDDIT
export async function PUT(req, { params }) {
    try {
        await connectToDB();
        const body = await req.json();
        const { name, url } = body;

        const updated = await Subreddit.findByIdAndUpdate(
            params.id,
            { name, url },
            { new: true }
        );

        return Response.json({ success: true, data: updated });
    } catch (err) {
        return Response.json({ success: false, error: err.message }, { status: 500 });
    }
}

// DELETE SUBREDDIT
export async function DELETE(req, { params }) {
    try {
        await connectToDB();
        await Subreddit.findByIdAndDelete(params.id);

        return Response.json({ success: true, message: "Deleted" });
    } catch (err) {
        return Response.json({ success: false, error: err.message }, { status: 500 });
    }
}
