import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  useInventoryDetail,
  useInventoryMovements,
  useStockIn,
  useStockOut,
  useAdjustStock,
} from "../../hooks/useAdmin";
import type { InventoryStatus, MovementType } from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";

const STATUS_LABEL: Record<InventoryStatus, string> = {
  IN_STOCK: "In Stock",
  LOW_STOCK: "Low Stock",
  OUT_OF_STOCK: "Out of Stock",
};

const STATUS_COLOR: Record<InventoryStatus, string> = {
  IN_STOCK: "text-moss",
  LOW_STOCK: "text-clay",
  OUT_OF_STOCK: "text-red-700",
};

const MOVEMENT_LABEL: Record<MovementType, string> = {
  STOCK_IN: "Stock In",
  STOCK_OUT: "Stock Out",
  ADJUSTMENT: "Adjustment",
};

type Operation = "STOCK_IN" | "STOCK_OUT" | "ADJUSTMENT";

/** Pulls the clearest available message out of the backend's error shape — a
 *  bean-validation failure (quantity/target) puts its message under `fields`, while
 *  ResourceNotFoundException/IllegalArgumentException (insufficient stock, product not
 *  found) put a direct message under `error`. See GlobalExceptionHandler. */
function extractErrorMessage(err: any): string {
  const data = err?.response?.data;
  if (data?.fields) {
    const first = Object.values(data.fields)[0];
    if (typeof first === "string") return first;
  }
  return data?.error ?? "Something went wrong. Please try again.";
}

export function AdminInventoryDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const { data: product, isLoading, isError } = useInventoryDetail(productId);
  const [movementsPage, setMovementsPage] = useState(0);
  const { data: movements, isLoading: movementsLoading } = useInventoryMovements(productId, movementsPage);

  const [formOpen, setFormOpen] = useState(false);
  const [operation, setOperation] = useState<Operation>("STOCK_IN");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const stockIn = useStockIn();
  const stockOut = useStockOut();
  const adjustStock = useAdjustStock();
  const { showToast } = useToast();

  const pending = stockIn.isPending || stockOut.isPending || adjustStock.isPending;

  if (isLoading) return <p className="text-muted">Loading...</p>;
  if (isError || !product) return <p className="text-[13px] text-red-700">Couldn't load this product.</p>;

  const resetForm = () => {
    setFormOpen(false);
    setAmount("");
    setReason("");
    setFormError(null);
  };

  const handleSave = () => {
    setFormError(null);
    const parsed = Number(amount);
    if (!amount.trim() || !Number.isFinite(parsed)) {
      setFormError(operation === "ADJUSTMENT" ? "Enter a target stock value" : "Enter a quantity");
      return;
    }

    const onSuccess = (label: string) => {
      showToast(label, "success");
      resetForm();
    };
    const onError = (err: any) => setFormError(extractErrorMessage(err));

    if (operation === "STOCK_IN") {
      stockIn.mutate(
        { productId: product.productId, quantity: parsed, reason: reason.trim() || undefined },
        { onSuccess: () => onSuccess("Stock added"), onError }
      );
    } else if (operation === "STOCK_OUT") {
      stockOut.mutate(
        { productId: product.productId, quantity: parsed, reason: reason.trim() || undefined },
        { onSuccess: () => onSuccess("Stock removed"), onError }
      );
    } else {
      adjustStock.mutate(
        { productId: product.productId, targetStock: parsed, reason: reason.trim() || undefined },
        { onSuccess: () => onSuccess("Stock adjusted"), onError }
      );
    }
  };

  return (
    <div>
      <Link to="/admin/inventory" className="text-[11px] uppercase tracking-wide text-muted hover:text-ink">
        &larr; Inventory
      </Link>

      <h1 className="font-display text-3xl mt-2 mb-1">{product.name}</h1>
      <p className="text-muted text-[13px] mb-6">
        {product.categoryName} · {product.slug} · {product.active ? "Active" : "Inactive"}
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="border border-line bg-surface p-5">
          <p className="text-[11px] uppercase tracking-wide text-muted mb-2">Current Stock</p>
          <p className="font-mono text-2xl">{product.stockQuantity}</p>
        </div>
        <div className="border border-line bg-surface p-5">
          <p className="text-[11px] uppercase tracking-wide text-muted mb-2">Status</p>
          <p className={`text-2xl ${STATUS_COLOR[product.status]}`}>{STATUS_LABEL[product.status]}</p>
        </div>
        <div className="border border-line bg-surface p-5">
          <p className="text-[11px] uppercase tracking-wide text-muted mb-2">Low-Stock Threshold</p>
          <p className="font-mono text-2xl">{product.lowStockThreshold}</p>
        </div>
        <div className="border border-line bg-surface p-5">
          <p className="text-[11px] uppercase tracking-wide text-muted mb-2">Last Updated</p>
          <p className="text-[13px] text-muted mt-2">{new Date(product.updatedAt).toLocaleString()}</p>
        </div>
      </div>

      <section className="border border-line bg-surface p-5 mb-6">
        <h2 className="text-[13px] uppercase tracking-wide text-muted mb-4">Manage Stock</h2>

        {!formOpen ? (
          <button
            onClick={() => setFormOpen(true)}
            className="text-[11px] uppercase tracking-wide border border-line px-4 py-2 hover:bg-ink hover:text-surface"
          >
            Adjust stock
          </button>
        ) : (
          <div className="max-w-md">
            <div className="flex gap-4 mb-4 text-[13px]">
              {(["STOCK_IN", "STOCK_OUT", "ADJUSTMENT"] as Operation[]).map((op) => (
                <label key={op} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="operation"
                    checked={operation === op}
                    onChange={() => {
                      setOperation(op);
                      setFormError(null);
                    }}
                  />
                  {MOVEMENT_LABEL[op]}
                </label>
              ))}
            </div>

            <label className="text-[11px] text-muted uppercase tracking-wide">
              {operation === "ADJUSTMENT" ? "Target Stock" : "Quantity"}
            </label>
            <input
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="border border-line px-3 py-2 text-[13px] bg-surface w-full mt-1 mb-3"
            />

            <label className="text-[11px] text-muted uppercase tracking-wide">Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                operation === "STOCK_IN"
                  ? "New shipment"
                  : operation === "STOCK_OUT"
                    ? "Damaged units"
                    : "Physical stock count"
              }
              className="border border-line px-3 py-2 text-[13px] bg-surface w-full mt-1 mb-3"
              rows={2}
            />

            {formError && <p className="text-[13px] text-red-700 mb-3">{formError}</p>}

            <div className="flex gap-3">
              <button
                onClick={resetForm}
                disabled={pending}
                className="text-[11px] uppercase tracking-wide border border-line text-muted px-4 py-2 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={pending}
                className="text-[11px] uppercase tracking-wide border border-moss bg-moss text-surface px-4 py-2 disabled:opacity-40"
              >
                {pending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="border border-line bg-surface p-5">
        <h2 className="text-[13px] uppercase tracking-wide text-muted mb-4">Inventory History</h2>

        {movementsLoading && <p className="text-muted text-[13px]">Loading...</p>}
        {!movementsLoading && movements?.content.length === 0 && (
          <p className="text-muted text-[13px]">No stock changes recorded yet.</p>
        )}

        {!movementsLoading && movements && movements.content.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Type</th>
                    <th className="py-2 pr-3">Before &rarr; Change &rarr; After</th>
                    <th className="py-2 pr-3">Reason</th>
                    <th className="py-2 pr-3">Admin</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.content.map((m) => (
                    <tr key={m.id} className="border-b border-line last:border-0">
                      <td className="py-2 pr-3 text-muted whitespace-nowrap">
                        {new Date(m.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2 pr-3">{MOVEMENT_LABEL[m.movementType]}</td>
                      <td className="py-2 pr-3 font-mono whitespace-nowrap">
                        {m.stockBefore} &rarr; {m.quantityChange >= 0 ? "+" : ""}
                        {m.quantityChange} &rarr; {m.stockAfter}
                      </td>
                      <td className="py-2 pr-3">{m.reason ?? <span className="text-muted">—</span>}</td>
                      <td className="py-2 pr-3 text-muted">{m.createdByEmail ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-4 text-[13px]">
              <span className="text-muted">
                Page {movements.number + 1} of {Math.max(movements.totalPages, 1)} · {movements.totalElements} total
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setMovementsPage((p) => Math.max(0, p - 1))}
                  disabled={movements.number === 0}
                  className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  onClick={() => setMovementsPage((p) => p + 1)}
                  disabled={movements.number + 1 >= movements.totalPages}
                  className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
