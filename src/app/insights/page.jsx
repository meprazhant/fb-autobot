"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  BarChart,
  CartesianGrid,
  XAxis,
  Bar,
  Line,
  LineChart,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  UserPlus,
  UserMinus,
  Activity,
  AlertCircle,
  Sparkles,
  Globe,
} from "lucide-react";
import { getCredential } from "../../lib/Credentials";

export default function InsightsPage() {
  const [loading, setLoading] = useState(true);
  const [accountInfo, setAccountInfo] = useState(null);
  const [profilePicture, setProfilePicture] = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [error, setError] = useState(null);
  const tkn = getCredential()?.fbPageToken;

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/graphql", {
          cache: "no-store",
          method: "POST",
          body: JSON.stringify({
            accessToken: tkn,
          }),
        });
        const json = await res.json();

        setAccountInfo(json?.data?.accountInfo || null);
        setProfilePicture(json?.data?.profilePicture || null);

        if (json?.data?.analytics?.error) {
          setError(json.data.analytics.error);
        } else {
          setAnalytics(json?.data?.analytics?.data || []);
        }
      } catch (e) {
        console.error("Error fetching insights:", e);
        setError({ message: "Failed to load insights data" });
      } finally {
        setLoading(false);
      }
    }
    if (tkn) fetchData();
  }, [tkn]);

  // Helper function to get metric by name and period
  function getMetric(name, period = null) {
    if (!Array.isArray(analytics)) return null;
    return analytics.find(
      (m) => m?.name === name && (period === null || m?.period === period)
    );
  }

  // Helper to get single value
  function getMetricValue(name, period = null, index = 0) {
    const metric = getMetric(name, period);
    return metric?.values?.[index]?.value || 0;
  }

  // Helper to get all values for a metric
  function getMetricValues(name, period) {
    const metric = getMetric(name, period);
    return metric?.values || [];
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <Activity className="w-12 h-12 animate-pulse mx-auto text-primary" />
          <p className="text-lg text-muted-foreground">Loading insights...</p>
        </div>
      </div>
    );
  }

  // Extract real data
  const lifetimeFollowers = getMetricValue("page_follows", "lifetime");
  const lifetimeFans = getMetricValue("page_fans", "day");
  const dailyImpressions = getMetricValue("page_impressions", "day");
  const weeklyImpressions = getMetricValue("page_impressions", "week");
  const monthlyImpressions = getMetricValue("page_impressions", "days_28");

  const dailyEngagements = getMetricValue("page_post_engagements", "day");
  const weeklyEngagements = getMetricValue("page_post_engagements", "week");
  const monthlyEngagements = getMetricValue("page_post_engagements", "days_28");

  const dailyNewLikes = getMetricValue("page_fan_adds", "day");
  const weeklyNewLikes = getMetricValue("page_fan_adds", "week");
  const monthlyNewLikes = getMetricValue("page_fan_adds", "days_28");

  const dailyUnlikes = getMetricValue("page_fan_removes_unique", "day");
  const weeklyUnlikes = getMetricValue("page_fan_removes_unique", "week");
  const monthlyUnlikes = getMetricValue("page_fan_removes_unique", "days_28");

  const dailyPostImpressions = getMetricValue("page_posts_impressions", "day");
  const weeklyPostImpressions = getMetricValue(
    "page_posts_impressions",
    "week"
  );

  // Prepare chart data - Daily metrics (last 2 days from API)
  const dailyValues = getMetricValues("page_impressions", "day");
  const dailyEngagementValues = getMetricValues("page_post_engagements", "day");
  const dailyChart = dailyValues.map((item, index) => ({
    date: item.end_time
      ? new Date(item.end_time).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      : `Day ${index + 1}`,
    impressions: item.value || 0,
    engagement: dailyEngagementValues[index]?.value || 0,
  }));

  // Weekly data for trend chart
  const weeklyFollowsValues = getMetricValues("page_follows", "week");
  const weeklyChart = weeklyFollowsValues.map((item, index) => ({
    date: item.end_time
      ? new Date(item.end_time).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      : `Week ${index + 1}`,
    followers: item.value || 0,
  }));

  // Get country data
  const countryData = getMetricValue("page_fans_country", "day");
  const topCountries =
    countryData && typeof countryData === "object"
      ? Object.entries(countryData)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([country, fans]) => ({ country, fans }))
      : [];

  // Calculate engagement rate
  const engagementRate =
    lifetimeFans > 0
      ? ((monthlyEngagements / lifetimeFans) * 100).toFixed(1)
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
              <Sparkles className="w-8 h-8 text-purple-600" />
              Dashboard Insights
            </h1>
            <p className="text-muted-foreground mt-2">
              Monitor your Facebook page performance in real-time
            </p>
          </div>
        </div>

        {/* Page Info Card */}
        <Card className="border-2 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-white to-blue-50 dark:from-gray-900 dark:to-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-6">
              {profilePicture?.data?.url && (
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-md opacity-50"></div>
                  <img
                    src={profilePicture.data.url}
                    alt="Profile"
                    className="relative w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 shadow-xl object-cover"
                  />
                </div>
              )}

              <div className="flex-1">
                <h2 className="text-3xl font-bold">
                  {accountInfo?.name || "Page Name"}
                </h2>
                <p className="text-muted-foreground mt-1">
                  {accountInfo?.global_brand_page_name || accountInfo?.name}
                </p>
                <p className="text-xs text-muted-foreground mt-2 font-mono">
                  ID: {accountInfo?.id || "N/A"}
                </p>
              </div>

              <div className="flex gap-3">
                <div className="text-center px-6 py-3 bg-white dark:bg-gray-800 rounded-lg shadow">
                  <div className="text-2xl font-bold text-blue-600">
                    {(lifetimeFollowers / 1000).toFixed(1)}K
                  </div>
                  <div className="text-xs text-muted-foreground">Followers</div>
                </div>
                <div className="text-center px-6 py-3 bg-white dark:bg-gray-800 rounded-lg shadow">
                  <div className="text-2xl font-bold text-purple-600">
                    {engagementRate}%
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Engagement
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800 dark:text-orange-200">
              <strong>API Notice:</strong> {error.message}
              {error.is_transient &&
                " This is a temporary issue. Please try again later."}
            </AlertDescription>
          </Alert>
        )}

        {/* Key Metrics Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Impressions"
            value={monthlyImpressions}
            subtitle="Last 28 days"
            icon={Eye}
            color="blue"
          />
          <MetricCard
            title="Engagement"
            value={monthlyEngagements}
            subtitle="Last 28 days"
            icon={Heart}
            color="pink"
          />
          <MetricCard
            title="Total Fans"
            value={lifetimeFans}
            subtitle="Lifetime"
            icon={Users}
            color="purple"
          />
          <MetricCard
            title="New Followers"
            value={lifetimeFollowers}
            subtitle="Lifetime total"
            icon={TrendingUp}
            color="green"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Daily Performance */}
          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Daily Performance
              </CardTitle>
              <CardDescription>
                Impressions and engagement over recent days
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dailyChart.length > 0 ? (
                <ChartContainer
                  config={{
                    impressions: {
                      label: "Impressions",
                      color: "hsl(217, 91%, 60%)",
                    },
                    engagement: {
                      label: "Engagement",
                      color: "hsl(280, 100%, 70%)",
                    },
                  }}
                  className="h-[300px]"
                >
                  <LineChart data={dailyChart}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      className="text-xs"
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="impressions"
                      stroke="var(--color-impressions)"
                      strokeWidth={3}
                      dot={{ fill: "var(--color-impressions)", r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="engagement"
                      stroke="var(--color-engagement)"
                      strokeWidth={3}
                      dot={{ fill: "var(--color-engagement)", r: 4 }}
                    />
                  </LineChart>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Followers Trend */}
          <Card className="shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-600" />
                Followers Trend
              </CardTitle>
              <CardDescription>Total followers over time</CardDescription>
            </CardHeader>
            <CardContent>
              {weeklyChart.length > 0 ? (
                <ChartContainer
                  config={{
                    followers: {
                      label: "Followers",
                      color: "hsl(280, 100%, 70%)",
                    },
                  }}
                  className="h-[300px]"
                >
                  <BarChart data={weeklyChart}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="stroke-muted"
                    />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      className="text-xs"
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="followers"
                      fill="var(--color-followers)"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Growth & Engagement Stats */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Growth Metrics */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                Growth Metrics
              </CardTitle>
              <CardDescription>Track your audience growth</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <GrowthItem
                  label="New Likes (28 days)"
                  value={monthlyNewLikes}
                  icon={UserPlus}
                  color="text-green-600"
                />
                <GrowthItem
                  label="New Likes (7 days)"
                  value={weeklyNewLikes}
                  icon={UserPlus}
                  color="text-green-600"
                />
                <GrowthItem
                  label="Unlikes (28 days)"
                  value={monthlyUnlikes}
                  icon={UserMinus}
                  color="text-red-600"
                />
                <GrowthItem
                  label="Unlikes (7 days)"
                  value={weeklyUnlikes}
                  icon={UserMinus}
                  color="text-red-600"
                />
              </div>
            </CardContent>
          </Card>

          {/* Top Countries */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-600" />
                Top Countries
              </CardTitle>
              <CardDescription>Where your fans are from</CardDescription>
            </CardHeader>
            <CardContent>
              {topCountries.length > 0 ? (
                <div className="space-y-4">
                  {topCountries.map((item, index) => (
                    <div
                      key={item.country}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                          {index + 1}
                        </div>
                        <span className="font-medium">{item.country}</span>
                      </div>
                      <span className="text-lg font-bold">
                        {item.fans.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No country data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Impressions Breakdown */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              Impressions Breakdown
            </CardTitle>
            <CardDescription>
              Detailed view of how your content is performing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <ImpressionItem
                label="Daily Impressions"
                value={dailyImpressions}
                postValue={dailyPostImpressions}
              />
              <ImpressionItem
                label="Weekly Impressions"
                value={weeklyImpressions}
                postValue={weeklyPostImpressions}
              />
              <ImpressionItem
                label="28-Day Impressions"
                value={monthlyImpressions}
                postValue={getMetricValue("page_posts_impressions", "days_28")}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, subtitle, icon: Icon, color }) {
  const colorMap = {
    blue: "from-blue-500 to-blue-600",
    pink: "from-pink-500 to-pink-600",
    purple: "from-purple-500 to-purple-600",
    green: "from-green-500 to-green-600",
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <h3 className="text-3xl font-bold mt-2">
              {typeof value === "number" ? value.toLocaleString() : value}
            </h3>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>
            )}
          </div>
          <div
            className={`p-3 rounded-xl bg-gradient-to-br ${colorMap[color]} shadow-lg`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function GrowthItem({ label, value, icon: Icon, color }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${color}`} />
        <span className="font-medium">{label}</span>
      </div>
      <span className="text-xl font-bold">{value.toLocaleString()}</span>
    </div>
  );
}

function ImpressionItem({ label, value, postValue }) {
  return (
    <div className="p-4 rounded-lg border bg-card">
      <p className="text-sm text-muted-foreground mb-2">{label}</p>
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <span className="text-xs">Total</span>
          <span className="text-lg font-bold">{value.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">Posts</span>
          <span className="text-sm font-semibold text-muted-foreground">
            {postValue.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
