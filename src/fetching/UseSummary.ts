import type { BaseAnswer } from "../types/request";
import type { Summary } from "../types/summaryTypes";
import buildPath from "./helper/buildPath";
import { useFetch } from "./helper/useFetch";

function useFoodSummary(committeeId: string | null) {
  const path = committeeId ? buildPath("/mealSummary", { committeeId }) : null;
  const { data, loading, error } = useFetch<BaseAnswer<Summary> | null>(path, null);
  return { summary: data?.success, loading, error };
}

function useGoodSummary(committeeId: string | null) {
  const path = committeeId ? buildPath("/goodSummary", { committeeId }) : null;
  const { data, loading, error } = useFetch<Summary | null>(path, null);
  return { summary: data, loading, error };
}

export { useFoodSummary, useGoodSummary }