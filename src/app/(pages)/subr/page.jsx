"use client";
import React from "react";

function page() {
  const [data, setData] = React.useState(null);
  const [res, setRes] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  async function uploadRSS() {
    setRes(null);
    setLoading(true);
    const res = await fetch("/api/rss2json", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ subreddit: data }),
    });
    const result = await res.json();
    setRes(result);
    console.log(result);
    alert("Submitted successfully");
    setData(null);
    setLoading(false);
  }
  return (
    <div className="flex justify-center items-center">
      <div className="flex p-4 rounded-xl border border-gray-300 flex-col gap-5">
        <h2 className="text-2xl font-semibold">Subreddit to json</h2>
        {/* input */}
        <input
          type="text"
          onChange={(e) => {
            setData(e.target.value);
          }}
          placeholder="Enter subreddit name"
          className="border border-gray-300 rounded-md p-2 w-96"
        />
        <button
          onClick={uploadRSS}
          disabled={loading || !data}
          className="bg-blue-600 text-white px-4 py-2 rounded-md w-full"
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
        {/* result */}
        {res && (
          <div>
            <h3 className="text-xl font-semibold mb-2">Result:</h3>
            <pre className="bg-gray-100 p-4 rounded-md max-h-96 overflow-auto">
              {JSON.stringify(res, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default page;
