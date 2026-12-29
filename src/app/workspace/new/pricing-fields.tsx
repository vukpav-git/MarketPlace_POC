"use client";

import { useState } from "react";
import type { Pricing } from "../../../lib/domain";

export function PricingFields() {
  const [pricing, setPricing] = useState<Pricing>("fixed");
  const auction = pricing === "auction";
  return (
    <>
      <label>
        Pricing type
        <select
          name="pricing"
          value={pricing}
          onChange={(event) =>
            setPricing(event.target.value === "auction" ? "auction" : "fixed")
          }
        >
          <option value="fixed">Fixed price</option>
          <option value="auction">Seven-day auction</option>
        </select>
      </label>
      <label>
        {auction ? "Minimum selling price (USD)" : "Total price (USD)"}
        <input
          name="price"
          type="number"
          min="1"
          max="100000"
          step="0.01"
          required
        />
        {auction && (
          <small>
            Bidding closes seven days after publication. The highest valid
            bidder wins one service.
          </small>
        )}
      </label>
      {!auction && (
        <label>
          Concurrent openings
          <input
            name="capacity"
            type="number"
            min="1"
            max="100"
            defaultValue="2"
            required
          />
        </label>
      )}
    </>
  );
}
