import mongoose from "mongoose";

let isConnected = false;

export async function connectToDB() {
    if (isConnected) {
        return;
    }

    if (!process.env.MONGODB_URI) {
        throw new Error("❌ MongoDB connection string is missing in .env");
    }

    try {
        const db = await mongoose.connect(process.env.MONGODB_URI, {
            dbName: "reddit_automation",
        });

        isConnected = true;
        console.log("✅ MongoDB Connected:", db.connection.host);
    } catch (err) {
        console.error("❌ MongoDB Connection Failed:", err);
    }
}
