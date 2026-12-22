import { useRef, useState } from "react";
import type { TransportRowProps } from "../types/transportTypes";
import { useCarbon } from "../fetching/useCarbon";
import "./style/TransportRow.css";


export default function TransportRow({ transport }: TransportRowProps) {
  const [distance, setDistance] = useState<number>(transport.distance || 0);
  const [carbonValue, setCarbonValue] = useState<number | null>(transport.co2Value);
  const latestRequest = useRef(0);
  const { fetchTransportCarbonValue } = useCarbon();


  async function handleDistanceChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newDist = e.target.value === "" ? 0 : parseFloat(e.target.value);
    if (newDist === distance) return;

    setDistance(newDist);
    transport.distance = newDist;

    const requestId = ++latestRequest.current;
    try {
      // Pass newDist: `distance` still holds the old value during this render
      const value = await fetchTransportCarbonValue(transport.transportId, newDist);
      if (requestId !== latestRequest.current) return; // a newer keystroke won
      setCarbonValue(value);
      transport.co2Value = value;
    } catch (error) {
      console.error("Failed to fetch carbon value:", error);
      console.log(transport.transportId, newDist)
      if (requestId === latestRequest.current) setCarbonValue(null);
    }
  }

  return (
    <div className="transport-row">

      {/* Transport name */}
      <div className="transport-cell transport-cell--name transport-cell--border-right">
        {transport.name}
      </div>

      {/* Distance input */}
      <div className="transport-cell transport-cell--border-right transport-cell--right">
        <input
          type="number"
          min={0}
          step={1}
          placeholder="0"
          value={distance}
          onChange={handleDistanceChange}
          className="transport-distance-input"
        />
        <span className="transport-unit">km</span>
      </div>

      {/* Carbon result */}
      <div className={`transport-cell transport-cell--right transport-cell--result ${carbonValue !== null ? "transport-cell--result-filled" : ""}`}>
        {carbonValue !== null ? carbonValue.toFixed(1) : "—"}
      </div>

    </div>
  );
}