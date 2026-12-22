import { API_URL } from "../constants/url";
import { EmptyCarbonResponse, type CarbonResponse } from "../types/Answers/carbonResponse";
import { useApi } from "./helper/useApi";
import { useFetch } from "./helper/useFetch";
import { useCallback } from "react";

function getUrl(category: string, objectId: string, value: number){
  let url: string;
  switch (category){
    case "transport":
      url = `/transportCarbon?objectId=${objectId}&distance=${value}`;
      break;
    case "food":
      url = `/foodCarbon?objectId=${objectId}&quantity=${value}`;
      break;
    case "good":
      url = `/goodCarbon?objectId=${objectId}&quantity=${value}`;
      break;
    default:
      throw new Error("This category cannot be fetched yet");
  }
  return url;
}

function useCarbonValue(category: string, objectId: string, value: number) {
  const path = getUrl(category,objectId,value);
  const { data, loading, error, refetch } = useFetch<CarbonResponse | null>(path, null);
  
  return { carbonResponse: data || EmptyCarbonResponse(), loading, error, refetch };
}

function useCarbon() {
  const apiFetch = useApi(); // hook: called while the component renders

  const fetchCarbonValue = useCallback(
    async (category: string, objectId: string, value: number) => {
      const path = getUrl(category, objectId, value);
      const response = await apiFetch(`${API_URL}${path}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      const json: CarbonResponse = JSON.parse(text);
      return json.carbon_value;
    },
    [apiFetch]
  );

  const fetchFoodCarbonValue = useCallback(
    (foodId: string, quantity: number) => fetchCarbonValue("food", foodId, quantity),
    [fetchCarbonValue]
  );

  const fetchTransportCarbonValue = useCallback(
    (transportId: string, distance: number) => fetchCarbonValue("transport", transportId, distance),
    [fetchCarbonValue]
  );

  const fetchGoodCarbonValue = useCallback(
    (goodId: string, quantity: number) => fetchCarbonValue("good", goodId, quantity),
    [fetchCarbonValue]
  );

  return { fetchFoodCarbonValue, fetchTransportCarbonValue, fetchGoodCarbonValue };
}

export { useCarbon, useCarbonValue }