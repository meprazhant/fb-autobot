import mongoose from "mongoose";

const SubredditSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        url: {
            type: String,
            required: true,
        }
    },
    { timestamps: true }
);

export default mongoose.models.Subreddit ||
    mongoose.model("Subreddit", SubredditSchema);
