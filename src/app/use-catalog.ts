"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  catalogParams,
  catalogUrl,
  readCatalogFilters,
  type CatalogFilters,
} from "../lib/catalog-filters";
import type { Listing } from "../lib/domain";

type UpdateMode = "typing" | "filter" | "jump" | "refresh";
type ResultStatus = "ready" | "pending" | "error";

export function useCatalog(
  initialFilters: CatalogFilters,
  initialListings: Listing[],
) {
  const [filters, setFilters] = useState(initialFilters);
  const [results, setResults] = useState({
    listings: initialListings,
    filters: initialFilters,
  });
  const [status, setStatus] = useState<ResultStatus>("ready");
  const activeRequest = useRef<AbortController | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const update = useCallback((next: CatalogFilters, mode: UpdateMode) => {
    window.clearTimeout(timer.current);
    activeRequest.current?.abort();
    const request = new AbortController();
    activeRequest.current = request;
    setFilters(next);
    setStatus("pending");

    if (mode !== "refresh") {
      const current =
        window.location.pathname +
        window.location.search +
        window.location.hash;
      const url = catalogUrl(
        next,
        mode === "jump" ? "#services" : window.location.hash,
      );
      if (url !== current) {
        if (mode === "typing") window.history.replaceState(null, "", url);
        else window.history.pushState(null, "", url);
      }
    }
    if (mode === "jump") document.getElementById("services")?.scrollIntoView();

    async function load() {
      try {
        const response = await fetch(
          "/api/v1/services?" + catalogParams(next),
          {
            signal: request.signal,
            cache: "no-store",
          },
        );
        if (!response.ok) throw new Error("Catalog request failed.");
        const { services } = (await response.json()) as { services: Listing[] };
        if (request.signal.aborted) return;
        setResults({ listings: services, filters: next });
        setStatus("ready");
      } catch {
        if (!request.signal.aborted) setStatus("error");
      }
    }

    if (mode === "typing") timer.current = window.setTimeout(load, 180);
    else void load();
  }, []);

  useEffect(() => {
    function restoreFilters() {
      const params = new URLSearchParams(window.location.search);
      update(
        readCatalogFilters({
          q: params.get("q") ?? undefined,
          category: params.getAll("category"),
          sort: params.get("sort") ?? undefined,
        }),
        "refresh",
      );
    }
    window.addEventListener("popstate", restoreFilters);
    return () => {
      window.removeEventListener("popstate", restoreFilters);
      window.clearTimeout(timer.current);
      activeRequest.current?.abort();
    };
  }, [update]);

  return { filters, results, status, update };
}
