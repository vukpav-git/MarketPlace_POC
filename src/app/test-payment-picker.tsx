import Link from "next/link";
import { testCards, type SavedPaymentMethod } from "../lib/domain";

export function TestPaymentPicker({
  methods,
}: {
  methods: SavedPaymentMethod[];
}) {
  return (
    <div className="listing-form mb-3 grid-cols-1!">
      {methods.length > 0 && (
        <label>
          Saved payment method
          <select
            className="w-full min-w-0"
            name="paymentMethod"
            defaultValue={methods.find((method) => method.isDefault)?.id ?? ""}
          >
            <option value="">Simulation without a saved card</option>
            {methods.map((method) => {
              const { brand, last4 } = testCards[method.kind];
              return (
                <option key={method.id} value={method.id}>
                  {brand} ending in {last4}
                </option>
              );
            })}
          </select>
        </label>
      )}
      <Link className="text-link" href="/workspace/buying/payments">
        Manage test cards
      </Link>
    </div>
  );
}
