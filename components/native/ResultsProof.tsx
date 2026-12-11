"use client";

// The trust line beside the offer. The results number is real: completed
// checks counted from the site's own event log (the Worker's D1 rows without
// the probe flag, last 7 days). Zero shows as zero — nothing is invented,
// rounded or padded while the fetch runs or if it fails.
import { useEffect, useState } from "react";

export default function ResultsProof() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/stats/results")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { results7d?: unknown } | null) => {
        if (
          alive &&
          data &&
          typeof data.results7d === "number" &&
          Number.isFinite(data.results7d)
        ) {
          setCount(data.results7d);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  if (count === null) return null;
  return (
    <p className="results-proof" data-results={count}>
      {count.toLocaleString("en-US")} {count === 1 ? "check" : "checks"} completed in the last 7 days
    </p>
  );
}
