"use client";
import { useState, useEffect, useCallback } from "react";
import { api, errorMessage } from "./api";
export function useData<T>(path: string | null, secured = false) {
  const [data, setData] = useState<T | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [count, setCount] = useState(0);
  const reload = useCallback(() => setCount((v) => v + 1), []);
  useEffect(() => {
    let live = true;
    if (!path) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    api<T>(path, {}, secured)
      .then((value) => {
        if (live) setData(value);
      })
      .catch((e) => {
        if (live) setError(errorMessage(e));
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, [path, secured, count]);
  return { data, loading, error, reload };
}
