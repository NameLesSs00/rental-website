"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useExpenses,
  useCreateExpense,
  useBulkCreateExpenses,
  useUpdateExpense,
  useDeleteExpense,
  extractExpenseError,
} from "@/lib/hooks/useExpense";
import { useAdminProperties } from "@/lib/hooks/useProperties";
import { useOwners, useOwnerProperties } from "@/lib/hooks/useOwner";
import { useExpenseServices } from "@/lib/hooks/useExpenseService";
import type {
  ExpenseItem,
  ExpensesQuery,
  BulkExpenseLineItem,
} from "@/lib/types/expense";
import ConfirmModal from "./ConfirmModal";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatMoney(value: number): string {
  return Number.isFinite(value)
    ? `$${value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    : "$0.00";
}

// ── Single Create / Edit Expense Slide-Over ───────────────────────────────────
function ExpenseFormPanel({
  expense,
  isOpen,
  onClose,
  onSaved,
  properties,
  owners,
  services,
  defaultOwnerId,
}: {
  expense: ExpenseItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  properties: Array<{ id: string; name: string; code: string }>;
  owners: Array<{ id: number; name: string }>;
  services: Array<{ id: number; name: string }>;
  defaultOwnerId?: number;
}) {
  const isEditing = !!expense;
  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();

  const [selectedOwnerId, setSelectedOwnerId] = useState<string>("");
  const [propertyId, setPropertyId] = useState("");
  const [expenseServiceId, setExpenseServiceId] = useState<string>("");
  const [value, setValue] = useState<string>("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const parsedOwnerId = selectedOwnerId ? Number(selectedOwnerId) : null;
  const ownerPropsQuery = useOwnerProperties(
    isOpen && !isEditing ? parsedOwnerId : null,
    { pageNumber: 1, pageSize: 100 }
  );

  const visibleProperties = parsedOwnerId
    ? ownerPropsQuery.data?.properties?.items ?? []
    : properties;

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    if (expense) {
      setSelectedOwnerId("");
      setPropertyId(expense.propertyId);
      setExpenseServiceId(String(expense.expenseServiceId));
      setValue(String(expense.value));
      setNote(expense.note ?? "");
    } else {
      setSelectedOwnerId(defaultOwnerId ? String(defaultOwnerId) : "");
      setPropertyId(properties[0]?.id ?? "");
      setExpenseServiceId(services[0] ? String(services[0].id) : "");
      setValue("");
      setNote("");
    }
  }, [isOpen, expense, properties, services, defaultOwnerId]);

  useEffect(() => {
    if (!isOpen || isEditing) return;
    if (parsedOwnerId && ownerPropsQuery.isLoading) return;
    const stillValid = visibleProperties.some((p) => p.id === propertyId);
    if (!stillValid) {
      setPropertyId(visibleProperties[0]?.id ?? "");
    }
  }, [
    isOpen,
    isEditing,
    parsedOwnerId,
    ownerPropsQuery.isLoading,
    visibleProperties,
    propertyId,
  ]);

  if (!isOpen) return null;

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const parsedServiceId = Number(expenseServiceId);
  const parsedValue = Number(value);
  const isFormValid =
    (isEditing || propertyId.trim().length > 0) &&
    Number.isInteger(parsedServiceId) &&
    parsedServiceId > 0 &&
    Number.isFinite(parsedValue) &&
    parsedValue > 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid || isSaving) return;
    setFormError(null);

    if (isEditing && expense) {
      updateMutation.mutate(
        {
          id: expense.id,
          payload: {
            expenseServiceId: parsedServiceId,
            value: parsedValue,
            note: note.trim(),
          },
        },
        {
          onSuccess: () => onSaved(),
          onError: (err) => {
            setFormError(extractExpenseError(err, "Failed to update expense."));
          },
        }
      );
    } else {
      createMutation.mutate(
        {
          propertyId,
          expenseServiceId: parsedServiceId,
          value: parsedValue,
          note: note.trim(),
        },
        {
          onSuccess: () => onSaved(),
          onError: (err) => {
            setFormError(extractExpenseError(err, "Failed to create expense."));
          },
        }
      );
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 transition-opacity"
        onClick={() => {
          if (!isSaving) onClose();
        }}
      />

      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dfe8e4] px-6 py-4">
          <h2 className="text-[18px] font-semibold text-[#183c2f]">
            {isEditing ? `Edit Expense #${expense.id}` : "Add Expense"}
          </h2>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full text-[#8a9a94] transition hover:bg-[#f5f7f6] hover:text-[#183c2f] disabled:opacity-50"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between overflow-y-auto p-6"
        >
          <div className="space-y-4">
            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                {formError}
              </div>
            )}

            {isEditing && expense ? (
              <div className="rounded-xl border border-[#dfe8e4] bg-[#f8faf9] p-3.5 text-[13px]">
                <p className="font-semibold text-[#183c2f]">
                  {expense.propertyName}{" "}
                  {expense.propertyCode ? `(${expense.propertyCode})` : ""}
                </p>
                <p className="mt-1 text-[12px] text-[#667c74]">
                  Owner: {expense.ownerName || "—"} ·{" "}
                  {expense.isChargedToCustomer
                    ? "Charged to customer"
                    : "Not charged to customer"}
                </p>
                <p className="mt-1 text-[11px] text-[#8a9a94]">
                  Property and customer-charge status cannot be changed after creation.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="expense-owner-filter"
                    className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
                  >
                    Filter Properties by Owner
                  </label>
                  <select
                    id="expense-owner-filter"
                    value={selectedOwnerId}
                    onChange={(e) => setSelectedOwnerId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
                  >
                    <option value="">All Owners</option>
                    {owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} (#{o.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="expense-property"
                    className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
                  >
                    Property <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="expense-property"
                    required
                    disabled={Boolean(parsedOwnerId && ownerPropsQuery.isLoading)}
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10 disabled:opacity-60"
                  >
                    <option value="" disabled>
                      {parsedOwnerId && ownerPropsQuery.isLoading
                        ? "Loading owner properties..."
                        : visibleProperties.length === 0
                        ? "No properties assigned to this owner"
                        : "Select a property..."}
                    </option>
                    {visibleProperties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.code ? `(${p.code})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="expense-service"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Expense Service <span className="text-red-500">*</span>
              </label>
              <select
                id="expense-service"
                required
                value={expenseServiceId}
                onChange={(e) => setExpenseServiceId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
              >
                <option value="" disabled>
                  Select an expense service...
                </option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="expense-value"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Amount / Value <span className="text-red-500">*</span>
              </label>
              <input
                id="expense-value"
                type="number"
                required
                min={0.01}
                step="0.01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="0.00"
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
              />
            </div>

            <div>
              <label
                htmlFor="expense-note"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Note
              </label>
              <textarea
                id="expense-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional description or invoice reference..."
                className="w-full rounded-xl border border-[#dfe8e4] bg-white p-3.5 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#dfe8e4] pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-[14px] font-medium text-[#667c74] transition hover:bg-[#f5f7f6] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid || isSaving}
              className="inline-flex min-w-[120px] items-center justify-center rounded-full bg-[#2e6f57] px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#255f49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Expense"
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Bulk Create Expenses Slide-Over ───────────────────────────────────────────
function BulkExpensesFormPanel({
  isOpen,
  onClose,
  onSaved,
  properties,
  owners,
  services,
  defaultOwnerId,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  properties: Array<{ id: string; name: string; code: string }>;
  owners: Array<{ id: number; name: string }>;
  services: Array<{ id: number; name: string }>;
  defaultOwnerId?: number;
}) {
  const bulkMutation = useBulkCreateExpenses();
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>("");
  const [propertyId, setPropertyId] = useState("");
  const [rows, setRows] = useState<Array<{ expenseServiceId: string; value: string; note: string }>>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const parsedOwnerId = selectedOwnerId ? Number(selectedOwnerId) : null;
  const ownerPropsQuery = useOwnerProperties(isOpen ? parsedOwnerId : null, {
    pageNumber: 1,
    pageSize: 100,
  });

  const visibleProperties = parsedOwnerId
    ? ownerPropsQuery.data?.properties?.items ?? []
    : properties;

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setSelectedOwnerId(defaultOwnerId ? String(defaultOwnerId) : "");
    setPropertyId(properties[0]?.id ?? "");
    setRows([
      {
        expenseServiceId: services[0] ? String(services[0].id) : "",
        value: "",
        note: "",
      },
    ]);
  }, [isOpen, properties, services, defaultOwnerId]);

  useEffect(() => {
    if (!isOpen) return;
    if (parsedOwnerId && ownerPropsQuery.isLoading) return;
    const stillValid = visibleProperties.some((p) => p.id === propertyId);
    if (!stillValid) {
      setPropertyId(visibleProperties[0]?.id ?? "");
    }
  }, [
    isOpen,
    parsedOwnerId,
    ownerPropsQuery.isLoading,
    visibleProperties,
    propertyId,
  ]);

  if (!isOpen) return null;

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        expenseServiceId: services[0] ? String(services[0].id) : "",
        value: "",
        note: "",
      },
    ]);
  }

  function removeRow(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  function updateRow(
    index: number,
    field: "expenseServiceId" | "value" | "note",
    val: string
  ) {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: val } : row))
    );
  }

  const totalPreview = rows.reduce((sum, row) => {
    const num = Number(row.value);
    return Number.isFinite(num) && num > 0 ? sum + num : sum;
  }, 0);

  const parsedRows: BulkExpenseLineItem[] = rows.map((row) => ({
    expenseServiceId: Number(row.expenseServiceId),
    value: Number(row.value),
    note: row.note.trim(),
  }));

  const isFormValid =
    propertyId.trim().length > 0 &&
    parsedRows.length > 0 &&
    parsedRows.every(
      (r) =>
        Number.isInteger(r.expenseServiceId) &&
        r.expenseServiceId > 0 &&
        Number.isFinite(r.value) &&
        r.value > 0
    );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid || bulkMutation.isPending) return;
    setFormError(null);

    bulkMutation.mutate(
      {
        propertyId,
        expenses: parsedRows,
      },
      {
        onSuccess: () => onSaved(),
        onError: (err) => {
          setFormError(
            extractExpenseError(err, "Failed to create bulk expenses.")
          );
        },
      }
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 transition-opacity"
        onClick={() => {
          if (!bulkMutation.isPending) onClose();
        }}
      />

      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dfe8e4] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9a441]">
              Transactional Batch
            </p>
            <h2 className="text-[18px] font-semibold text-[#183c2f]">
              Bulk Add Expenses
            </h2>
          </div>
          <button
            type="button"
            disabled={bulkMutation.isPending}
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full text-[#8a9a94] transition hover:bg-[#f5f7f6] hover:text-[#183c2f]"
          >
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="bulk-owner-filter"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Filter Properties by Owner
              </label>
              <select
                id="bulk-owner-filter"
                value={selectedOwnerId}
                onChange={(e) => setSelectedOwnerId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
              >
                <option value="">All Owners</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name} (#{o.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="bulk-property"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Property <span className="text-red-500">*</span>
              </label>
              <select
                id="bulk-property"
                required
                disabled={Boolean(parsedOwnerId && ownerPropsQuery.isLoading)}
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57] disabled:opacity-60"
              >
                <option value="" disabled>
                  {parsedOwnerId && ownerPropsQuery.isLoading
                    ? "Loading owner properties..."
                    : visibleProperties.length === 0
                    ? "No properties assigned to this owner"
                    : "Select a property..."}
                </option>
                {visibleProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.code ? `(${p.code})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between pt-2">
              <h3 className="text-[13px] font-semibold text-[#183c2f]">
                Expense Items ({rows.length})
              </h3>
              <div className="flex items-center gap-2">
                <Link
                  href="/admin/expense-services"
                  className="text-[12px] font-medium text-[#2e6f57] hover:underline"
                >
                  Manage Services
                </Link>
                <button
                  type="button"
                  onClick={addRow}
                  className="rounded-lg border border-[#d9e7e1] bg-[#f4f9f7] px-3 py-1.5 text-[12px] font-medium text-[#2e6f57] transition hover:bg-[#e6f2ed]"
                >
                  + Add Row
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {rows.map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#dfe8e4] bg-[#f8faf9] p-3.5"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#667c74]">
                      Item #{idx + 1}
                    </span>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRow(idx)}
                        className="text-[12px] font-medium text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#667c74]">
                        Service *
                      </label>
                      <select
                        required
                        value={row.expenseServiceId}
                        onChange={(e) =>
                          updateRow(idx, "expenseServiceId", e.target.value)
                        }
                        className="h-10 w-full rounded-lg border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
                      >
                        <option value="" disabled>
                          Select service...
                        </option>
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#667c74]">
                        Value *
                      </label>
                      <input
                        type="number"
                        required
                        min={0.01}
                        step="0.01"
                        value={row.value}
                        onChange={(e) => updateRow(idx, "value", e.target.value)}
                        placeholder="0.00"
                        className="h-10 w-full rounded-lg border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
                      />
                    </div>
                  </div>

                  <div className="mt-2.5">
                    <label className="mb-1 block text-[11px] font-medium text-[#667c74]">
                      Note
                    </label>
                    <input
                      type="text"
                      value={row.note}
                      onChange={(e) => updateRow(idx, "note", e.target.value)}
                      placeholder="Optional note..."
                      className="h-9 w-full rounded-lg border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#dfe8e4] bg-[#f8faf9] px-6 py-4">
            <div className="text-[13px] text-[#667c74]">
              Total:{" "}
              <strong className="text-[15px] text-[#183c2f]">
                {formatMoney(totalPreview)}
              </strong>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={bulkMutation.isPending}
                onClick={onClose}
                className="rounded-full px-4 py-2 text-[13px] font-medium text-[#667c74] transition hover:bg-[#e8efec]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isFormValid || bulkMutation.isPending}
                className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-[#2e6f57] px-5 py-2 text-[13px] font-medium text-white transition hover:bg-[#255f49] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {bulkMutation.isPending ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  `Create ${rows.length} Expense${rows.length === 1 ? "" : "s"}`
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Main Content Component ────────────────────────────────────────────────────
export default function ExpensesContent() {
  const searchParams = useSearchParams();
  const initialPropertyId = searchParams.get("propertyId") || undefined;
  const rawOwnerId = searchParams.get("ownerId");
  const initialOwnerId =
    rawOwnerId && Number.isFinite(Number(rawOwnerId))
      ? Number(rawOwnerId)
      : undefined;

  const [query, setQuery] = useState<ExpensesQuery>({
    pageNumber: 1,
    pageSize: 10,
    isDeleted: false,
    propertyId: initialPropertyId,
    ownerId: initialOwnerId,
  });

  useEffect(() => {
    const paramProp = searchParams.get("propertyId") || undefined;
    const paramOwnerRaw = searchParams.get("ownerId");
    const paramOwner =
      paramOwnerRaw && Number.isFinite(Number(paramOwnerRaw))
        ? Number(paramOwnerRaw)
        : undefined;
    if (paramProp !== undefined || paramOwner !== undefined) {
      setQuery((prev) => ({
        ...prev,
        propertyId: paramProp ?? prev.propertyId,
        ownerId: paramOwner ?? prev.ownerId,
        pageNumber: 1,
      }));
    }
  }, [searchParams]);

  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");

  const [isSingleOpen, setIsSingleOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<ExpenseItem | null>(null);

  const { data, isLoading, isError, isFetching, refetch } = useExpenses(query);
  const deleteMutation = useDeleteExpense();

  const propertiesQuery = useAdminProperties({
    pageNumber: 1,
    pageSize: 100,
    isDeleted: false,
  });
  const ownersQuery = useOwners({
    pageNumber: 1,
    pageSize: 100,
    isDeleted: false,
  });
  const servicesQuery = useExpenseServices({
    pageNumber: 1,
    pageSize: 100,
    isDeleted: false,
  });

  const properties = propertiesQuery.data?.items ?? [];
  const owners = ownersQuery.data?.items ?? [];
  const services = servicesQuery.data?.items ?? [];

  function handleResetFilters() {
    setStartDateInput("");
    setEndDateInput("");
    setQuery({
      pageNumber: 1,
      pageSize: 10,
      isDeleted: false,
    });
  }

  function handleConfirmDelete() {
    if (!expenseToDelete) return;
    deleteMutation.mutate(expenseToDelete.id, {
      onSettled: () => {
        setExpenseToDelete(null);
      },
    });
  }

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const currentPage = query.pageNumber ?? 1;

  const hasActiveFilters = Boolean(
    query.propertyId ||
      query.ownerId !== undefined ||
      query.expenseServiceId !== undefined ||
      query.isChargedToCustomer !== undefined ||
      query.startDate ||
      query.endDate
  );

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#d9a441]">
            Finance
          </p>
          <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#183c2f] lg:text-[32px]">
            Expenses
          </h1>
          <p className="mt-1 text-[14px] text-[#667c74]">
            Track, filter, and manage property expenses across owners and services.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/expense-services"
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#dfe8e4] bg-white px-4 text-[13px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
          >
            Manage Services
          </Link>
          <button
            type="button"
            onClick={() => setIsBulkOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#2e6f57] bg-white px-4 text-[14px] font-medium text-[#2e6f57] transition hover:bg-[#f4f9f7]"
          >
            Bulk Add
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingExpense(null);
              setIsSingleOpen(true);
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-5 text-[14px] font-medium text-white shadow-sm transition hover:bg-[#255f49] hover:shadow"
          >
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
            </svg>
            Add Expense
          </button>
        </div>
      </header>

      {/* Filters Toolbar */}
      <div className="mb-4 rounded-2xl border border-[#dfe8e4] bg-white p-4 shadow-[0_4px_16px_rgba(31,77,61,0.04)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Filter by property"
            value={query.propertyId ?? ""}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                propertyId: e.target.value || undefined,
                pageNumber: 1,
              }))
            }
            className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
          >
            <option value="">All Properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.code ? `(${p.code})` : ""}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by owner"
            value={query.ownerId !== undefined ? String(query.ownerId) : ""}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                ownerId: e.target.value ? Number(e.target.value) : undefined,
                pageNumber: 1,
              }))
            }
            className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
          >
            <option value="">All Owners</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} (#{o.id})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by expense service"
            value={
              query.expenseServiceId !== undefined
                ? String(query.expenseServiceId)
                : ""
            }
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                expenseServiceId: e.target.value
                  ? Number(e.target.value)
                  : undefined,
                pageNumber: 1,
              }))
            }
            className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
          >
            <option value="">All Expense Services</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by charged status"
            value={
              query.isChargedToCustomer === undefined
                ? ""
                : String(query.isChargedToCustomer)
            }
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                isChargedToCustomer:
                  e.target.value === ""
                    ? undefined
                    : e.target.value === "true",
                pageNumber: 1,
              }))
            }
            className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
          >
            <option value="">All Charge Statuses</option>
            <option value="true">Charged to Customer</option>
            <option value="false">Not Charged</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium text-[#667c74]">From</span>
            <input
              type="date"
              aria-label="Start date"
              value={startDateInput}
              onChange={(e) => {
                const val = e.target.value;
                setStartDateInput(val);
                setQuery((prev) => ({
                  ...prev,
                  startDate: val ? `${val}T00:00:00Z` : undefined,
                  pageNumber: 1,
                }));
              }}
              className="h-9 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium text-[#667c74]">To</span>
            <input
              type="date"
              aria-label="End date"
              value={endDateInput}
              onChange={(e) => {
                const val = e.target.value;
                setEndDateInput(val);
                setQuery((prev) => ({
                  ...prev,
                  endDate: val ? `${val}T23:59:59Z` : undefined,
                  pageNumber: 1,
                }));
              }}
              className="h-9 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
            />
          </div>

          <select
            aria-label="Items per page"
            value={query.pageSize ?? 10}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                pageSize: Number(e.target.value),
                pageNumber: 1,
              }))
            }
            className="h-9 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] font-medium text-[#183c2f] outline-none focus:border-[#2e6f57]"
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="h-9 rounded-xl border border-[#dfe8e4] px-3 text-[12px] font-medium text-[#667c74] transition hover:bg-[#f5f7f6] hover:text-[#183c2f]"
            >
              Reset Filters
            </button>
          )}

          {!isLoading && (
            <span className="ml-auto rounded-full border border-[#dfe8e4] bg-[#f8faf9] px-3 py-1 text-[12px] font-medium text-[#667c74]">
              {totalCount} Expense{totalCount !== 1 ? "s" : ""}
              {isFetching ? " · Updating..." : ""}
            </span>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      {!isLoading && items.length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#dfe8e4] bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a9a94]">
              Showing Total
            </p>
            <p className="mt-0.5 text-[18px] font-semibold text-[#183c2f]">
              {formatMoney(items.reduce((sum, i) => sum + i.value, 0))}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfe8e4] bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a9a94]">
              Charged to Customer
            </p>
            <p className="mt-0.5 text-[18px] font-semibold text-[#b7791f]">
              {formatMoney(
                items
                  .filter((i) => i.isChargedToCustomer)
                  .reduce((sum, i) => sum + i.value, 0)
              )}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfe8e4] bg-white px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a9a94]">
              Uncharged
            </p>
            <p className="mt-0.5 text-[18px] font-semibold text-[#2e6f57]">
              {formatMoney(
                items
                  .filter((i) => !i.isChargedToCustomer)
                  .reduce((sum, i) => sum + i.value, 0)
              )}
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="w-full overflow-hidden rounded-2xl border border-[#dfe8e4] bg-white shadow-[0_8px_24px_rgba(31,77,61,0.05)]">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-[14px] text-[#8a9a94]">
            <span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
            Loading expenses...
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-[15px] font-medium text-[#183c2f]">
              Failed to load expenses
            </p>
            <p className="mt-1 text-[13px] text-[#667c74]">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-full bg-[#2e6f57] px-4 py-2 text-[13px] font-medium text-white transition hover:bg-[#255f49]"
            >
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
            <p className="text-[16px] font-medium text-[#183c2f]">
              No expenses found
            </p>
            <p className="mt-1 mb-6 max-w-sm text-[14px] text-[#667c74]">
              {hasActiveFilters
                ? "Try clearing or adjusting your active filters."
                : "Get started by recording your first property expense."}
            </p>
            {!hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setEditingExpense(null);
                  setIsSingleOpen(true);
                }}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#255f49]"
              >
                Add Expense
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="border-b border-[#dfe8e4] bg-[#f8faf9] text-[12px] font-semibold uppercase tracking-wider text-[#667c74]">
                  <tr>
                    <th className="px-5 py-3.5">ID</th>
                    <th className="px-5 py-3.5">Property</th>
                    <th className="px-5 py-3.5">Owner</th>
                    <th className="px-5 py-3.5">Service</th>
                    <th className="px-5 py-3.5">Value</th>
                    <th className="px-5 py-3.5">Charged</th>
                    <th className="px-5 py-3.5">Note</th>
                    <th className="px-5 py-3.5">Created</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f4f2] text-[14px]">
                  {items.map((item) => (
                    <tr key={item.id} className="transition hover:bg-[#f8faf9]">
                      <td className="px-5 py-4 font-mono text-[13px] font-semibold text-[#2e6f57]">
                        #{item.id}
                      </td>
                      <td className="px-5 py-4">
                        <span className="block font-medium text-[#183c2f]">
                          {item.propertyName}
                        </span>
                        {item.propertyCode && (
                          <span className="font-mono text-[11px] text-[#667c74]">
                            Code: {item.propertyCode}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-[13px] text-[#40544c]">
                        {item.ownerName || "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-md bg-[#f5f7f6] px-2.5 py-1 text-[12px] font-medium text-[#183c2f]">
                          {item.expenseServiceName}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#183c2f]">
                        {formatMoney(item.value)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.isChargedToCustomer
                              ? "bg-[#fff8ec] text-[#b7791f]"
                              : "bg-[#eaf4ef] text-[#2e6f57]"
                          }`}
                        >
                          {item.isChargedToCustomer ? "Charged" : "Uncharged"}
                        </span>
                      </td>
                      <td className="max-w-[180px] truncate px-5 py-4 text-[13px] text-[#667c74]">
                        {item.note || "—"}
                      </td>
                      <td className="px-5 py-4 text-[13px] text-[#667c74]">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExpense(item);
                              setIsSingleOpen(true);
                            }}
                            className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
                          >
                            Edit
                          </button>
                          {!item.isChargedToCustomer && (
                            <button
                              type="button"
                              onClick={() => setExpenseToDelete(item)}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[12px] font-medium text-red-700 transition hover:bg-red-100"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dfe8e4] bg-[#f8faf9] px-6 py-3.5 text-[13px] text-[#667c74]">
              <span>
                Page <strong className="text-[#183c2f]">{currentPage}</strong> of{" "}
                <strong className="text-[#183c2f]">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    setQuery((prev) => ({
                      ...prev,
                      pageNumber: Math.max(1, (prev.pageNumber ?? 1) - 1),
                    }))
                  }
                  className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] transition hover:bg-[#f5f7f6] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setQuery((prev) => ({
                      ...prev,
                      pageNumber: Math.min(totalPages, (prev.pageNumber ?? 1) + 1),
                    }))
                  }
                  className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] transition hover:bg-[#f5f7f6] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Single Create / Edit Slide-Over */}
      <ExpenseFormPanel
        expense={editingExpense}
        isOpen={isSingleOpen}
        onClose={() => setIsSingleOpen(false)}
        onSaved={() => setIsSingleOpen(false)}
        properties={properties}
        owners={owners}
        services={services}
        defaultOwnerId={query.ownerId}
      />

      {/* Bulk Create Slide-Over */}
      <BulkExpensesFormPanel
        isOpen={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
        onSaved={() => setIsBulkOpen(false)}
        properties={properties}
        owners={owners}
        services={services}
        defaultOwnerId={query.ownerId}
      />

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!expenseToDelete}
        title="Delete Expense"
        message={
          expenseToDelete
            ? `Are you sure you want to soft-delete expense #${expenseToDelete.id} (${expenseToDelete.expenseServiceName} — ${formatMoney(expenseToDelete.value)})?`
            : ""
        }
        confirmText="Delete"
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setExpenseToDelete(null)}
      />
    </div>
  );
}
