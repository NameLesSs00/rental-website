"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useSettlementReport,
  useExportSettlementReportPdf,
} from "@/lib/hooks/useSettlement";
import { useAdminProperties } from "@/lib/hooks/useProperties";
import { useOwners } from "@/lib/hooks/useOwner";
import type {
  SettlementReportQuery,
  SettlementStatus,
} from "@/lib/types/settlement";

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

export default function SettlementsReportSection() {
  const [query, setQuery] = useState<SettlementReportQuery>({
    pageNumber: 1,
    pageSize: 10,
  });
  const [startDateInput, setStartDateInput] = useState("");
  const [endDateInput, setEndDateInput] = useState("");

  const reportQuery = useSettlementReport(query, true);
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

  const summary = reportQuery.data?.summary;
  const items = reportQuery.data?.items ?? [];
  const currentPage = query.pageNumber ?? 1;
  const totalPages = Math.max(
    1,
    reportQuery.data?.pagination?.totalPages ?? 1
  );

  const hasActiveFilters = Boolean(
    query.propertyId ||
      query.ownerId !== undefined ||
      query.status !== undefined ||
      query.startDate ||
      query.endDate
  );

  function handleResetFilters() {
    setStartDateInput("");
    setEndDateInput("");
    setQuery({ pageNumber: 1, pageSize: 10 });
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

  return (
    <div className="space-y-4">
      {/* Filters + Export */}
      <div className="rounded-2xl border border-[#dfe8e4] bg-white p-5 shadow-[0_8px_24px_rgba(31,77,61,0.05)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#183c2f]">
              Settlements Report
            </h2>
            <p className="text-[13px] text-[#667c74]">
              Filter by property, owner, status, or date range and export as PDF.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/settlements"
              className="inline-flex h-10 items-center justify-center rounded-full border border-[#dfe8e4] bg-white px-4 text-[13px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
            >
              Manage Settlements →
            </Link>
            <button
              type="button"
              disabled={exportPdfMutation.isPending}
              onClick={handleExportPdf}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-5 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#255f49] disabled:opacity-50"
            >
              {exportPdfMutation.isPending
                ? "Exporting PDF..."
                : hasActiveFilters
                ? "Export Filtered PDF"
                : "Export PDF"}
            </button>
          </div>
        </div>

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

      {/* Summary KPIs */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
              Settlements
            </p>
            <p className="mt-1 text-[20px] font-semibold text-[#183c2f]">
              {summary.totalSettlements}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
              Pending
            </p>
            <p className="mt-1 text-[20px] font-semibold text-[#b7791f]">
              {summary.pendingSettlements}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
              Delivered
            </p>
            <p className="mt-1 text-[20px] font-semibold text-[#2e6f57]">
              {summary.deliveredSettlements}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
              Total Bookings
            </p>
            <p className="mt-1 text-[20px] font-semibold text-[#183c2f]">
              {formatMoney(summary.totalBookings)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
              Total Expenses
            </p>
            <p className="mt-1 text-[20px] font-semibold text-red-600">
              {formatMoney(summary.totalExpenses)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#dfe8e4] bg-white p-4">
            <p className="text-[11px] font-semibold uppercase text-[#8a9a94]">
              Total Net
            </p>
            <p
              className={`mt-1 text-[20px] font-semibold ${
                summary.totalNetAmount >= 0 ? "text-[#2e6f57]" : "text-red-600"
              }`}
            >
              {formatMoney(summary.totalNetAmount)}
            </p>
          </div>
        </div>
      )}

      {/* Table */}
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
        ) : items.length === 0 ? (
          <p className="py-20 text-center text-[14px] text-[#667c74]">
            No settlement report items match the current filters.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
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
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f4f2] text-[14px]">
                  {items.map((item) => {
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
                          {formatDate(item.startDate)} → {formatDate(item.endDate)}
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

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
                  className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] disabled:opacity-45"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setQuery((prev) => ({
                      ...prev,
                      pageNumber: Math.min(
                        totalPages,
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
  );
}
