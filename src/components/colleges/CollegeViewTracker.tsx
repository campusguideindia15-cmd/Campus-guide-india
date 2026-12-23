"use client";

import { useEffect } from "react";

export function CollegeViewTracker({ collegeId }: { collegeId: string }) {
  useEffect(() => {
    const key = `cgi_viewed_${collegeId}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Proceed to server dedupe even if sessionStorage is restricted
    }

    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeId }),
    }).catch(() => {
      // Non-critical analytics call
    });
  }, [collegeId]);

  return null;
}
