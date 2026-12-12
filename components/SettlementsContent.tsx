"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useSettlements,
  useSettlementById,
  useCreateSettlement,
  useDeliverSettlement,
  useSettlementReport,
  useExportSettlementReportPdf,
  extractSettlementError,
} from "@/lib/hooks/useSettlement";
import { useAdminProperties } from "@/lib/hooks/useProperties";
import { useOwners } from "@/lib/hooks/useOwner";
import type {
  SettlementsQuery,
  SettlementStatus,
} from "@/lib/types/settlement";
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

function isPendingStatus(status: number | string): boolean {
  if (typeof status === "number") return status === 1;
  return status.toLowerCase() === "pending";
}

// ── Create Settlement Slide-Over Panel ────────────────────────────────────────
function CreateSettlementPanel({
  isOpen,
  onClose,
  onCreated,
  properties,
}: {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (settlementId: number) => void;
  properties: Array<{ id: string; name: string; code: string }>;
}) {
  const createMutation = useCreateSettlement();
  const [propertyId, setPropertyId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setPropertyId(properties[0]?.id ?? "");
    const today = new Date().toISOString().slice(0, 10);
    setStartDate(today);
    setEndDate(today);
  }, [isOpen, properties]);

  if (!isOpen) return null;

  const today = new Date().toISOString().slice(0, 10);
  const isFormValid =
    propertyId.trim().length > 0 &&
    startDate.length > 0 &&
    endDate.length > 0 &&
    startDate <= endDate &&
    endDate <= today; // End date cannot be in the future

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid || createMutation.isPending) return;
    setFormError(null);

    createMutation.mutate(
      {
        propertyId,
        startDate: `${startDate}T00:00:00Z`,
        endDate: `${endDate}T23:59:59Z`,
      },
      {
        onSuccess: (created) => {
          onCreated(created.id);
        },
        onError: (err) => {
          setFormError(
            extractSettlementError(err, "Failed to create settlement.")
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
          if (!createMutation.isPending) onClose();
        }}
      />

      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dfe8e4] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9a441]">
              New Settlement
            </p>
            <h2 className="text-[18px] font-semibold text-[#183c2f]">
              Create Property Settlement
            </h2>
          </div>
          <button
            type="button"
            disabled={createMutation.isPending}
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

            <div>
              <label
                htmlFor="settlement-property"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Property <span className="text-red-500">*</span>
              </label>
              <select
                id="settlement-property"
                required
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
              >
                <option value="" disabled>
                  Select a property...
                </option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.code ? `(${p.code})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settlement-start"
                  className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
                >
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="settlement-start"
                  type="date"
                  required
                  max={new Date().toISOString().slice(0, 10)}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
                />
              </div>

              <div>
                <label
                  htmlFor="settlement-end"
                  className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
                >
                  End Date <span className="text-red-500">*</span>
                </label>
                <input
                  id="settlement-end"
                  type="date"
                  required
                  min={startDate || undefined}
                  max={new Date().toISOString().slice(0, 10)}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
                />
              </div>
            </div>

            <p className="text-[12px] leading-relaxed text-[#667c74]">
              Creating a settlement calculates all eligible bookings and expenses
              for the selected property within this date range.
            </p>

            {propertyId && (
              <Link
                href={`/admin/expenses?propertyId=${propertyId}`}
                className="inline-flex items-center text-[12px] font-medium text-[#2e6f57] hover:underline"
              >
                Review Property Expenses →
              </Link>
            )}
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#dfe8e4] pt-4">
            <button
              type="button"
              disabled={createMutation.isPending}
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-[14px] font-medium text-[#667c74] transition hover:bg-[#f5f7f6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid || createMutation.isPending}
              className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-[#2e6f57] px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#255f49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createMutation.isPending ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                "Create Settlement"
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Settlement Details Slide-Over Panel ───────────────────────────────────────
function SettlementDetailsPanel({
  settlementId,
  isOpen,
  onClose,
  onRequestDeliver,
  isDelivering,
}: {
  settlementId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestDeliver: (id: number) => void;
  isDelivering: boolean;
}) {
  const { data: details, isLoading, isError } = useSettlementById(
    isOpen ? settlementId : null
  );

  if (!isOpen || settlementId === null) return null;

  const isPending = details ? isPendingStatus(details.status) : false;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dfe8e4] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9a441]">
              Settlement #{settlementId}
            </p>
            <h2 className="text-[18px] font-semibold text-[#183c2f]">
              {details?.propertyName || "Settlement Details"}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {details && isPending && (
              <button
                type="button"
                disabled={isDelivering}
                onClick={() => onRequestDeliver(details.id)}
                className="rounded-full bg-[#2e6f57] px-4 py-1.5 text-[13px] font-medium text-white transition hover:bg-[#255f49] disabled:opacity-50"
              >
                {isDelivering ? "Delivering..." : "Deliver Settlement"}
              </button>
            )}
            <button
              type="button"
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
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-20 text-[14px] text-[#8a9a94]">
              <span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
              Loading settlement details...
            </div>
          ) : isError || !details ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-[13px] text-red-700">
              Could not load settlement details.
            </div>
          ) : (
            <>
              {/* Meta + Status */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dfe8e4] bg-[#f8faf9] p-4">
                <div>
                  <p className="text-[12px] text-[#667c74]">Owner</p>
                  <p className="text-[15px] font-semibold text-[#183c2f]">
                    {details.owner?.name} (#{details.owner?.id})
                  </p>
                  <p className="text-[12px] text-[#667c74]">
                    {details.owner?.phone} · {details.owner?.email}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/expenses?propertyId=${details.propertyId}`}
                      className="text-[11px] font-medium text-[#2e6f57] hover:underline"
                    >
                      Property Expenses →
                    </Link>
                    <Link
                      href="/admin/owners"
                      className="text-[11px] font-medium text-[#2e6f57] hover:underline"
                    >
                      Owners Directory →
                    </Link>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-semibold ${
                      isPending
                        ? "bg-[#fff8ec] text-[#b7791f]"
                        : "bg-[#eaf4ef] text-[#2e6f57]"
                    }`}
                  >
                    {details.statusName || (isPending ? "Pending" : "Delivered")}
                  </span>
                  <p className="mt-1.5 text-[12px] text-[#667c74]">
                    {formatDate(details.startDate)} → {formatDate(details.endDate)}
                  </p>
                  {details.deliveredAt && (
                    <p className="text-[11px] text-[#8a9a94]">
                      Delivered {formatDate(details.deliveredAt)}
                      {details.deliveredByOwner
                        ? ` to ${details.deliveredByOwner.name}`
                        : ""}
                    </p>
                  )}
                </div>
              </div>

              {/* Financial Summary */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#dfe8e4] bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a9a94]">
                    Total Bookings
                  </p>
                  <p className="mt-1 text-[18px] font-semibold text-[#183c2f]">
                    {formatMoney(details.totalBookings)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#dfe8e4] bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a9a94]">
                    Total Expenses
                  </p>
                  <p className="mt-1 text-[18px] font-semibold text-red-600">
                    {formatMoney(details.totalExpenses)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#dfe8e4] bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8a9a94]">
                    Net Amount
                  </p>
                  <p
                    className={`mt-1 text-[18px] font-semibold ${
                      details.netAmount >= 0 ? "text-[#2e6f57]" : "text-red-600"
                    }`}
                  >
                    {formatMoney(details.netAmount)}
                  </p>
                </div>
              </div>

              {/* Bookings Breakdown */}
              <section>
                <h3 className="mb-2.5 text-[14px] font-semibold text-[#183c2f]">
                  Included Bookings ({details.bookings?.length ?? 0})
                </h3>
                <div className="overflow-hidden rounded-xl border border-[#dfe8e4]">
                  {!details.bookings?.length ? (
                    <p className="bg-[#f8faf9] px-4 py-5 text-center text-[13px] text-[#667c74]">
                      No bookings included in this settlement.
                    </p>
                  ) : (
                    <table className="w-full text-left text-[13px]">
                      <thead className="border-b border-[#dfe8e4] bg-[#f8faf9] text-[11px] font-semibold uppercase text-[#667c74]">
                        <tr>
                          <th className="px-4 py-2.5">Booking #</th>
                          <th className="px-4 py-2.5">Stay</th>
                          <th className="px-4 py-2.5">Status</th>
                          <th className="px-4 py-2.5 text-right">Owner Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f4f2]">
                        {details.bookings.map((b) => (
                          <tr key={b.bookingId}>
                            <td className="px-4 py-2.5 font-mono font-semibold text-[#2e6f57]">
                              {b.bookingNumber}
                            </td>
                            <td className="px-4 py-2.5 text-[#40544c]">
                              {b.checkIn} → {b.checkOut}
                            </td>
                            <td className="px-4 py-2.5 text-[#667c74]">
                              {b.status}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-[#183c2f]">
                              {formatMoney(b.savedOwnerAmount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>

              {/* Expenses Breakdown */}
              <section>
                <h3 className="mb-2.5 text-[14px] font-semibold text-[#183c2f]">
                  Included Expenses ({details.expenses?.length ?? 0})
                </h3>
                <div className="overflow-hidden rounded-xl border border-[#dfe8e4]">
                  {!details.expenses?.length ? (
                    <p className="bg-[#f8faf9] px-4 py-5 text-center text-[13px] text-[#667c74]">
                      No expenses included in this settlement.
                    </p>
                  ) : (
                    <table className="w-full text-left text-[13px]">
                      <thead className="border-b border-[#dfe8e4] bg-[#f8faf9] text-[11px] font-semibold uppercase text-[#667c74]">
                        <tr>
                          <th className="px-4 py-2.5">ID</th>
                          <th className="px-4 py-2.5">Service</th>
                          <th className="px-4 py-2.5">Note</th>
                          <th className="px-4 py-2.5">Charged</th>
                          <th className="px-4 py-2.5 text-right">Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f4f2]">
                        {details.expenses.map((ex) => (
                          <tr key={ex.expenseId}>
                            <td className="px-4 py-2.5 font-mono text-[#2e6f57]">
                              #{ex.expenseId}
                            </td>
                            <td className="px-4 py-2.5 font-medium text-[#183c2f]">
                              {ex.expenseServiceName}
                            </td>
                            <td className="max-w-[160px] truncate px-4 py-2.5 text-[#667c74]">
                              {ex.note || "—"}
                            </td>
                            <td className="px-4 py-2.5">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  ex.isChargedToCustomer
                                    ? "bg-[#fff8ec] text-[#b7791f]"
                                    : "bg-[#eaf4ef] text-[#2e6f57]"
                                }`}
                              >
                                {ex.isChargedToCustomer ? "Yes" : "No"}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-red-600">
                              {formatMoney(ex.savedValue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </>
  );
}

// ── Main Content Component ────────────────────────────────────────────────────
export default function SettlementsContent() {
  const searchParams = useSearchParams();
  const initialPropertyId = searchParams.get("propertyId") || undefined;
  const rawOwnerId = searchParams.get("ownerId");
  const initialOwnerId =
    rawOwnerId && Number.isFinite(Number(rawOwnerId))
      ? Number(rawOwnerId)
      : undefined;

  const [activeTab, setActiveTab] = useState<"list" | "report">("list");
  const [query, setQuery] = useState<SettlementsQuery>({
    pageNumber: 1,
    pageSize: 10,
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

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedSettlementId, setSelectedSettlementId] = useState<number | null>(
    null
  );
  const [deliverConfirmId, setDeliverConfirmId] = useState<number | null>(null);

  const settlementsQuery = useSettlements(query);
  const reportQuery = useSettlementReport(query, activeTab === "report");
  const deliverMutation = useDeliverSettlement();
  const exportPdfMutation = useExportSettlementReportPdf();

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

  const properties = propertiesQuery.data?.items ?? [];
  const owners = ownersQuery.data?.items ?? [];

  function handleResetFilters() {
    setStartDateInput("");
    setEndDateInput("");
    setQuery({
      pageNumber: 1,
      pageSize: 10,
    });
  }

  function handleConfirmDeliver() {
    if (deliverConfirmId === null) return;
    deliverMutation.mutate(deliverConfirmId, {
      onSettled: () => {
        setDeliverConfirmId(null);
      },
    });
  }

  function handleExportPdf() {
    exportPdfMutation.mutate({
      propertyId: query.propertyId,
      ownerId: query.ownerId,
      status: query.status,
      startDate: query.startDate,
      endDate: query.endDate,
    });
  }

  const hasActiveFilters = Boolean(
    query.propertyId ||
      query.ownerId !== undefined ||
      query.status !== undefined ||
      query.startDate ||
      query.endDate
  );

  const listItems = settlementsQuery.data?.items ?? [];
  const listTotal = settlementsQuery.data?.totalCount ?? 0;
  const listTotalPages = Math.max(1, settlementsQuery.data?.totalPages ?? 1);
  const currentPage = query.pageNumber ?? 1;

  const reportSummary = reportQuery.data?.summary;
  const reportItems = reportQuery.data?.items ?? [];
  const reportTotalPages = Math.max(
    1,
    reportQuery.data?.pagination?.totalPages ?? 1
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
            Settlements
          </h1>
          <p className="mt-1 text-[14px] text-[#667c74]">
            Create property settlements, deliver payouts to owners, and export reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={exportPdfMutation.isPending}
            onClick={handleExportPdf}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#2e6f57] bg-white px-4 text-[14px] font-medium text-[#2e6f57] transition hover:bg-[#f4f9f7] disabled:opacity-50"
          >
            {exportPdfMutation.isPending
              ? "Exporting..."
              : hasActiveFilters
              ? "Export Filtered PDF"
              : "Export PDF"}
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-5 text-[14px] font-medium text-white shadow-sm transition hover:bg-[#255f49] hover:shadow"
          >
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
            </svg>
            Create Settlement
          </button>
        </div>
      </header>

      {/* View Mode Switch */}
      <div className="mb-4 inline-flex rounded-xl border border-[#dfe8e4] bg-white p-1 text-[13px]">
        <button
          type="button"
          onClick={() => setActiveTab("list")}
          className={`h-8 rounded-lg px-4 font-medium transition ${
            activeTab === "list"
              ? "bg-[#2e6f57] text-white shadow-sm"
              : "text-[#667c74] hover:text-[#183c2f]"
          }`}
        >
          Settlements
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("report")}
          className={`h-8 rounded-lg px-4 font-medium transition ${
            activeTab === "report"
              ? "bg-[#2e6f57] text-white shadow-sm"
              : "text-[#667c74] hover:text-[#183c2f]"
          }`}
        >
          Report & Summary
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-4 rounded-2xl border border-[#dfe8e4] bg-white p-4 shadow-[0_4px_16px_rgba(31,77,61,0.04)]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
            aria-label="Filter by status"
            value={query.status !== undefined ? String(query.status) : ""}
            onChange={(e) =>
              setQuery((prev) => ({
                ...prev,
                status: e.target.value
                  ? (Number(e.target.value) as SettlementStatus)
                  : undefined,
                pageNumber: 1,
              }))
            }
            className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] text-[#183c2f] outline-none focus:border-[#2e6f57]"
          >
            <option value="">All Statuses</option>
            <option value="1">Pending</option>
            <option value="2">Delivered</option>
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
        </div>
      </div>

      {/* Tab 1: Settlements List */}
      {activeTab === "list" ? (
        <div className="w-full overflow-hidden rounded-2xl border border-[#dfe8e4] bg-white shadow-[0_8px_24px_rgba(31,77,61,0.05)]">
          {settlementsQuery.isLoading ? (
            <div className="flex items-center justify-center py-20 text-[14px] text-[#8a9a94]">
              <span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
              Loading settlements...
            </div>
          ) : settlementsQuery.isError ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-[15px] font-medium text-[#183c2f]">
                Failed to load settlements
              </p>
              <button
                type="button"
                onClick={() => settlementsQuery.refetch()}
                className="mt-4 rounded-full bg-[#2e6f57] px-4 py-2 text-[13px] font-medium text-white"
              >
                Retry
              </button>
            </div>
          ) : listItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
              <p className="text-[16px] font-medium text-[#183c2f]">
                No settlements found
              </p>
              <p className="mt-1 mb-6 max-w-sm text-[14px] text-[#667c74]">
                {hasActiveFilters
                  ? "Try clearing your active filters."
                  : "Create your first property settlement to get started."}
              </p>
              {!hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="inline-flex h-9 items-center justify-center rounded-full bg-[#2e6f57] px-4 text-[13px] font-medium text-white"
                >
                  Create Settlement
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] text-left">
                  <thead className="border-b border-[#dfe8e4] bg-[#f8faf9] text-[12px] font-semibold uppercase tracking-wider text-[#667c74]">
                    <tr>
                      <th className="px-5 py-3.5">ID</th>
                      <th className="px-5 py-3.5">Property</th>
                      <th className="px-5 py-3.5">Owner</th>
                      <th className="px-5 py-3.5">Period</th>
                      <th className="px-5 py-3.5">Bookings</th>
                      <th className="px-5 py-3.5">Expenses</th>
                      <th className="px-5 py-3.5">Net</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f4f2] text-[14px]">
                    {listItems.map((item) => {
                      const pending = isPendingStatus(item.status);
                      return (
                        <tr
                          key={item.id}
                          className="transition hover:bg-[#f8faf9]"
                        >
                          <td className="px-5 py-4 font-mono text-[13px] font-semibold text-[#2e6f57]">
                            #{item.id}
                          </td>
                          <td className="px-5 py-4 font-medium text-[#183c2f]">
                            {item.propertyName}
                          </td>
                          <td className="px-5 py-4">
                            <span className="block text-[13px] font-medium text-[#183c2f]">
                              {item.ownerName}
                            </span>
                            <span className="text-[11px] text-[#667c74]">
                              {item.ownerPhone}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-[12px] text-[#667c74]">
                            {formatDate(item.startDate)} → {formatDate(item.endDate)}
                          </td>
                          <td className="px-5 py-4 font-medium text-[#183c2f]">
                            {formatMoney(item.totalBookings)}
                          </td>
                          <td className="px-5 py-4 font-medium text-red-600">
                            {formatMoney(item.totalExpenses)}
                          </td>
                          <td
                            className={`px-5 py-4 font-semibold ${
                              item.netAmount >= 0
                                ? "text-[#2e6f57]"
                                : "text-red-600"
                            }`}
                          >
                            {formatMoney(item.netAmount)}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                pending
                                  ? "bg-[#fff8ec] text-[#b7791f]"
                                  : "bg-[#eaf4ef] text-[#2e6f57]"
                              }`}
                            >
                              {item.statusName || (pending ? "Pending" : "Delivered")}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedSettlementId(item.id)}
                                className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
                              >
                                Details
                              </button>
                              {pending && (
                                <button
                                  type="button"
                                  onClick={() => setDeliverConfirmId(item.id)}
                                  className="rounded-lg border border-[#2e6f57] bg-[#2e6f57] px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-[#255f49]"
                                >
                                  Deliver
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dfe8e4] bg-[#f8faf9] px-6 py-3.5 text-[13px] text-[#667c74]">
                <span>
                  Page <strong className="text-[#183c2f]">{currentPage}</strong> of{" "}
                  <strong className="text-[#183c2f]">{listTotalPages}</strong> ·{" "}
                  {listTotal} total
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
                    className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] disabled:opacity-45"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={currentPage >= listTotalPages}
                    onClick={() =>
                      setQuery((prev) => ({
                        ...prev,
                        pageNumber: Math.min(
                          listTotalPages,
                          (prev.pageNumber ?? 1) + 1
                        ),
                      }))
                    }
                    className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] disabled:opacity-45"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Tab 2: Report & Summary */
        <div className="space-y-4">
          {reportSummary && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
                <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
                  Settlements
                </p>
                <p className="mt-1 text-[20px] font-semibold text-[#183c2f]">
                  {reportSummary.totalSettlements}
                </p>
              </div>
              <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
                <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
                  Pending
                </p>
                <p className="mt-1 text-[20px] font-semibold text-[#b7791f]">
                  {reportSummary.pendingSettlements}
                </p>
              </div>
              <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
                <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
                  Delivered
                </p>
                <p className="mt-1 text-[20px] font-semibold text-[#2e6f57]">
                  {reportSummary.deliveredSettlements}
                </p>
              </div>
              <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
                <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
                  Total Bookings
                </p>
                <p className="mt-1 text-[20px] font-semibold text-[#183c2f]">
                  {formatMoney(reportSummary.totalBookings)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
                <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
                  Total Expenses
                </p>
                <p className="mt-1 text-[20px] font-semibold text-red-600">
                  {formatMoney(reportSummary.totalExpenses)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
                <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
                  Total Net
                </p>
                <p
                  className={`mt-1 text-[20px] font-semibold ${
                    reportSummary.totalNetAmount >= 0
                      ? "text-[#2e6f57]"
                      : "text-red-600"
                  }`}
                >
                  {formatMoney(reportSummary.totalNetAmount)}
                </p>
              </div>
            </div>
          )}

          <div className="w-full overflow-hidden rounded-2xl border border-[#dfe8e4] bg-white shadow-[0_8px_24px_rgba(31,77,61,0.05)]">
            {reportQuery.isLoading ? (
              <div className="flex items-center justify-center py-20 text-[14px] text-[#8a9a94]">
                <span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
                Loading settlement report...
              </div>
            ) : reportQuery.isError ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-[15px] font-medium text-[#183c2f]">
                  Failed to load settlement report
                </p>
                <button
                  type="button"
                  onClick={() => reportQuery.refetch()}
                  className="mt-4 rounded-full bg-[#2e6f57] px-4 py-2 text-[13px] font-medium text-white"
                >
                  Retry
                </button>
              </div>
            ) : reportItems.length === 0 ? (
              <p className="py-20 text-center text-[14px] text-[#667c74]">
                No report items match the current filters.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="border-b border-[#dfe8e4] bg-[#f8faf9] text-[12px] font-semibold uppercase tracking-wider text-[#667c74]">
                      <tr>
                        <th className="px-5 py-3.5">ID</th>
                        <th className="px-5 py-3.5">Property</th>
                        <th className="px-5 py-3.5">Owner</th>
                        <th className="px-5 py-3.5">Period</th>
                        <th className="px-5 py-3.5">Bookings</th>
                        <th className="px-5 py-3.5">Expenses</th>
                        <th className="px-5 py-3.5">Net</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0f4f2] text-[14px]">
                      {reportItems.map((item) => {
                        const pending = isPendingStatus(item.status);
                        return (
                          <tr
                            key={item.settlementId}
                            className="transition hover:bg-[#f8faf9]"
                          >
                            <td className="px-5 py-4 font-mono text-[13px] font-semibold text-[#2e6f57]">
                              #{item.settlementId}
                            </td>
                            <td className="px-5 py-4 font-medium text-[#183c2f]">
                              {item.property?.name}
                            </td>
                            <td className="px-5 py-4 text-[13px] text-[#40544c]">
                              {item.owner?.name}
                            </td>
                            <td className="px-5 py-4 text-[12px] text-[#667c74]">
                              {formatDate(item.startDate)} →{" "}
                              {formatDate(item.endDate)}
                            </td>
                            <td className="px-5 py-4 text-[13px]">
                              <span className="font-medium text-[#183c2f]">
                                {formatMoney(item.totalBookings)}
                              </span>
                              <span className="ml-1.5 text-[11px] text-[#8a9a94]">
                                ({item.bookings?.length ?? 0})
                              </span>
                            </td>
                            <td className="px-5 py-4 text-[13px]">
                              <span className="font-medium text-red-600">
                                {formatMoney(item.totalExpenses)}
                              </span>
                              <span className="ml-1.5 text-[11px] text-[#8a9a94]">
                                ({item.expenses?.length ?? 0})
                              </span>
                            </td>
                            <td
                              className={`px-5 py-4 font-semibold ${
                                item.netAmount >= 0
                                  ? "text-[#2e6f57]"
                                  : "text-red-600"
                              }`}
                            >
                              {formatMoney(item.netAmount)}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                  pending
                                    ? "bg-[#fff8ec] text-[#b7791f]"
                                    : "bg-[#eaf4ef] text-[#2e6f57]"
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedSettlementId(item.settlementId)
                                }
                                className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
                              >
                                Details
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#dfe8e4] bg-[#f8faf9] px-6 py-3.5 text-[13px] text-[#667c74]">
                  <span>
                    Page <strong className="text-[#183c2f]">{currentPage}</strong>{" "}
                    of{" "}
                    <strong className="text-[#183c2f]">
                      {reportTotalPages}
                    </strong>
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
                      className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] disabled:opacity-45"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= reportTotalPages}
                      onClick={() =>
                        setQuery((prev) => ({
                          ...prev,
                          pageNumber: Math.min(
                            reportTotalPages,
                            (prev.pageNumber ?? 1) + 1
                          ),
                        }))
                      }
                      className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] disabled:opacity-45"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Create Settlement Slide-Over */}
      <CreateSettlementPanel
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(newId) => {
          setIsCreateOpen(false);
          setSelectedSettlementId(newId);
        }}
        properties={properties}
      />

      {/* Settlement Details Slide-Over */}
      <SettlementDetailsPanel
        settlementId={selectedSettlementId}
        isOpen={selectedSettlementId !== null}
        onClose={() => setSelectedSettlementId(null)}
        onRequestDeliver={(id) => setDeliverConfirmId(id)}
        isDelivering={deliverMutation.isPending}
      />

      {/* Deliver Confirmation */}
      <ConfirmModal
        isOpen={deliverConfirmId !== null}
        title="Deliver Settlement"
        message={
          deliverConfirmId !== null
            ? `Mark settlement #${deliverConfirmId} as delivered to the owner? Linked expenses will also be marked as charged.`
            : ""
        }
        confirmText="Deliver"
        isPending={deliverMutation.isPending}
        onConfirm={handleConfirmDeliver}
        onCancel={() => setDeliverConfirmId(null)}
      />
    </div>
  );
}
