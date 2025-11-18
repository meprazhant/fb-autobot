
export async function GET(req) {
    try {
        // get source from query param
        const { searchParams } = new URL(req.url);
        const source = searchParams.get('source');
        if (!source) {
            return Response.json({ error: "Missing source parameter" }, { status: 400 });
        }
        const url = feedArray.find(feed => feed.name === source)?.url || source;
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`;
        const res = await fetch(apiUrl);
        const data = await res.json();
        return Response.json({ success: true, data });
    } catch (error) {
        return Response.json({ success: false, error: error.message }, { status: 500 });
    }
}

export const feedArray = [
    {
        name: "footballfancast",
        url: "https://www.footballfancast.com/feed/",
    },
    {
        name: "CaughtOfside",
        url: "https://www.caughtoffside.com/feed/",
    },
    {
        name: "dasfootball",
        url: "https://dasfootball.com/feed/",
    },
    {
        name: "ManUTD",
        url: "https://www.manutd.com/Feeds/NewsSecondRSSFeed"
    },
    {
        name: "Real Madrid News",
        url: 'http://www.realmadridnews.com/feed'
    },

];