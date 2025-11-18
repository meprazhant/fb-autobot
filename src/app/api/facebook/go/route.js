
export async function POST(req) {
    try {
        const { imageUrl, caption } = await req.json();

        const USER_TOKEN = process.env.FB_ACCESS_TOKEN;
        // const PAGE_TOKEN = process.env.FB_USER_TOKEN;
        // const PAGE_ID = process.env.FB_PAGE_ID;
        const PAGE_TOKEN = "EAAJ6rvsobYUBP2ZAZC1oOd923uZAxE6r9jr6wdut8bybRJc3ibte09EuZB9050DLZCERZAyP2j3722Pk6w8vZA0Ye40oczZCKJlUHlF3CZC4vWx3nEWuNTczYs8aADfUkraVHJHuZC1qecQygFUAzdDPDg6Fs3DHQGw93gx9bUbZBAqVVhUoZAF5U6vtWHY9qfKstUdK56uG"
        const PAGE_ID = "321632362115000"

        if (!USER_TOKEN || !PAGE_TOKEN || !PAGE_ID)
            return Response.json({ error: "Missing tokens env" }, { status: 500 });

        // 1️⃣ Upload image using USER TOKEN (unpublished)

        const multiIds = [];



        try {
            const url = `https://graph.facebook.com/v24.0/${PAGE_ID}/photos`;

            const params = {
                url: imageUrl[0],
                message: caption || "",
                access_token: PAGE_TOKEN,
            };

            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams(params),
            });

            console.log("Success:", res.data);
            return Response.json({
                success: true,
                data: res.data,
            });

        } catch (error) {
            console.error("Error:", error.response?.data || error.message);
        }

        // for (let i = 0; i < imageUrl.length; i++) {

        //   const url = 'https://graph.facebook.com/me/photos';

        //   const data = `url=${encodeURIComponent(imageUrl[i])}&published=false&access_token=${USER_TOKEN}`;

        //   const response = await fetch(url, {
        //     method: 'POST',
        //     headers: {
        //       'Content-Type': 'application/x-www-form-urlencoded',
        //     },
        //     body: data,
        //   });

        //   const text = await response.json();

        //   console.log(text);


        //   multiIds.push(text.id);

        //   if (!response.ok || !text.id) {
        //     return Response.json(
        //       {
        //         error: "Facebook image upload failed",
        //         detail: text,
        //       },
        //       { status: 500 }
        //     );
        //   }
        // }

        // const publishRes = await fetch(
        //   `https://graph.facebook.com/321632362115000/feed`,
        //   {
        //     method: "POST",
        //     headers: {
        //       "Content-Type": "application/x-www-form-urlencoded",
        //     },
        //     body: new URLSearchParams({
        //       message: caption || "",
        //       access_token: "EAAJ6rvsobYUBP2ZAZC1oOd923uZAxE6r9jr6wdut8bybRJc3ibte09EuZB9050DLZCERZAyP2j3722Pk6w8vZA0Ye40oczZCKJlUHlF3CZC4vWx3nEWuNTczYs8aADfUkraVHJHuZC1qecQygFUAzdDPDg6Fs3DHQGw93gx9bUbZBAqVVhUoZAF5U6vtWHY9qfKstUdK56uG",
        //       // "attached_media[0]": JSON.stringify({ media_fbid: multiIds[0] }),
        //     }),
        //   }
        // );

        // const publishData = await publishRes.json();
        // console.log("FB Publish:", publishData);

        // if (!publishRes.ok) {
        //   return Response.json(
        //     {
        //       error: "Facebook publish failed",
        //       detail: publishData,
        //     },
        //     { status: 500 }
        //   );
        // }

        // SUCCESS 🚀
        return Response.json({
            success: true,
            post_id: publishData.id,
            link: `https://facebook.com/${publishData.id}`,
        });
    } catch (err) {
        return Response.json(
            { error: "Unexpected server error", detail: err.message },
            { status: 500 }
        );
    }
}
