// app/api/facebook-page/route.js

export const runtime = "edge";

export async function POST(req) {
  const body = await req.json();
  const { accessToken } = body;

  try {
    const ACCESS_TOKEN = accessToken;

    // --- Page Info ---
    const accountInfoEndpoint = `https://graph.facebook.com/v24.0/me?fields=id,name,global_brand_page_name&access_token=${ACCESS_TOKEN}`;
    const accountRes = await fetch(accountInfoEndpoint);
    const accountInfo = await accountRes.json();

    // --- Profile Picture ---
    const profilePicEndpoint = `https://graph.facebook.com/v24.0/me/picture?redirect=false&type=large&access_token=${ACCESS_TOKEN}`;
    const picRes = await fetch(profilePicEndpoint);
    const profilePicture = await picRes.json();

    // --- Insights / Analytics ---
    // Use only valid, non-deprecated metrics
    const metrics = [
      "page_impressions",
      "page_follows",
      "page_daily_follows",
      "page_post_engagements",
      "page_posts_impressions",
      "post_media_view",
      "page_actions_post_reactions_total",
      "page_fans",
      "page_fans_country",
      "page_fan_adds",
      "page_fan_removes_unique",
      // "content_monetization_earnings"
    ].join(",");

    const analyticsEndpoint = `https://graph.facebook.com/v24.0/me/insights?metric=${metrics}&access_token=${ACCESS_TOKEN}`;
    console.log(analyticsEndpoint);
    const analyticsRes = await fetch(analyticsEndpoint);
    const analytics = await analyticsRes.json();

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          accountInfo,
          profilePicture,
          analytics,
        },
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
