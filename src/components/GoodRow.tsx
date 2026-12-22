import { memo } from "react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../auth/AuthContext";
import { useAsyncStatus } from "../fetching/helper/ErrorHandling";
import { ObjectSearchableDropdown } from "./Dropdown";
import { useGood } from "../fetching/UseGood"
import type { GoodRowProps, Good } from "../types/goodsTypes"
import { useCarbon } from "../fetching/useCarbon";
import "./style/Row.css";

function GoodRow({ goods, data, onChange }: GoodRowProps) {
  const { id, goodId, name, category, quantity, co2Value } = data;
  const [ selectedGood, setSelectedGood ] = useState<Good | null>(null);
  const { token } = useAuth();
  const { fetchGoodCarbonValue } = useCarbon();
  const latestRequest = useRef(0);

  // Fetch good if the row is filled, i.e. the goodId != null
  const { good, loading, error } = useGood(goodId || null);
  const status = useAsyncStatus({ loading, error });

  useEffect(() => {
    if (goodId !== "" && good) {
      setSelectedGood(good);
    }
  }, [goodId, good]);

  if (status) return status;
  if (token == null){
    return <div>You're not logged in correctly...</div>
  }
  

  async function handleGoodSelect(good: Good) {
    const requestId = ++latestRequest.current;
    setSelectedGood(good);
    onChange({ name: good.name, goodId: good.id, co2Value: null });
    if (quantity !== "" && quantity > 0) {
      try {
        const result = await fetchGoodCarbonValue(good.id, quantity);
        if (requestId !== latestRequest.current) return; // a newer request won
        onChange({ co2Value: result });
      } catch (error) {
        console.error("Failed to fetch carbon value:", error);
        if (requestId === latestRequest.current) onChange({ co2Value: null });
      }
    }
  }

  async function handleQuantityChange(e: React.ChangeEvent<HTMLInputElement>) {
    const requestId = ++latestRequest.current;
    const qty = e.target.value === "" ? "" : parseFloat(e.target.value);
    onChange({ quantity: qty });
    if (goodId && qty !== "" && qty > 0) {
      try {
        const result = await fetchGoodCarbonValue(goodId, qty);
        if (requestId !== latestRequest.current) return; // a newer request won
        onChange({ co2Value: result });
      } catch (error) {
        console.error("Failed to fetch carbon value:", error);
        if (requestId === latestRequest.current) onChange({ co2Value: null });
      }
    } else {
      onChange({ co2Value: null });
    }
  }

  const expectedUnit = selectedGood?.expectedUnit != null ? `(${selectedGood?.expectedUnit})` : ""

  return (
    <div className="row">

      {/* Column headers */}
      <div className="col-header">Achat</div>
      <div className="col-header">Catégorie</div>
      <div className="col-header col-header--right">Quantité <em className="col-header-sub">{expectedUnit}</em></div>
      <div className="col-header col-header--right">Émissions <em className="col-header-sub">(kgCO2-éq)</em></div>

      {/* Good dropdown */}
      <div className="cell cell--border-right cell--dropdown">
        <ObjectSearchableDropdown
          options={goods}
          selectedObject={selectedGood}
          computeOnSelect={handleGoodSelect}
        />
      </div>

      {/* Category (read-only) */}
      <div className="cell cell--border-right cell--text cell--category">
        {selectedGood?.category ?? "—"}
      </div>

      {/* Quantity input */}
      <div className="cell cell--border-right cell--right">
        <input
          type="number"
          min={0}
          step={0.1}
          placeholder="0"
          value={quantity}
          onChange={handleQuantityChange}
          className="qty-input"
        />
      </div>

      {/* Carbon value (read-only, green when filled) */}
      <div className={`cell cell--right cell--result ${co2Value !== null ? "cell--result-filled" : ""}`}>
        {co2Value !== null ? co2Value.toFixed(1) : "—"}
      </div>

    </div>
  );
}

export default memo(GoodRow);