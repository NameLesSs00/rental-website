"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  useExpenseServices,
  useCreateExpenseService,
  useUpdateExpenseService,
  useDeleteExpenseService,
  extractExpenseServiceError,
} from "@/lib/hooks/useExpenseService";
import type {
  ExpenseServiceItem,
  ExpenseServicesQuery,
} from "@/lib/types/expenseService";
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

// ── Slide-Over Form Panel ─────────────────────────────────────────────────────
function ExpenseServiceFormPanel({
  service,
  isOpen,
  onClose,
  onSaved,
}: {
  service: ExpenseServiceItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEditing = !!service;
  const createMutation = useCreateExpenseService();
  const updateMutation = useUpdateExpenseService();

  const [name, setName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setName(service?.name ?? "");
  }, [isOpen, service]);

  if (!isOpen) return null;

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const trimmedName = name.trim();
  const isFormValid = trimmedName.length > 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid || isSaving) return;
    setFormError(null);

    const payload = { name: trimmedName };

    if (isEditing && service) {
      updateMutation.mutate(
        { id: service.id, payload },
        {
          onSuccess: () => onSaved(),
          onError: (err) => {
            setFormError(
              extractExpenseServiceError(err, "Failed to update expense service.")
            );
          },
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => onSaved(),
        onError: (err) => {
          setFormError(
            extractExpenseServiceError(err, "Failed to create expense service.")
          );
        },
      });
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
            {isEditing ? "Edit Expense Service" : "Add Expense Service"}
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

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between p-6">
          <div className="space-y-4">
            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="expense-service-name"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Service Name <span className="text-red-500">*</span>
              </label>
              <input
                id="expense-service-name"
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Electricity, Plumbing, Cleaning"
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
              />
              <p className="mt-1.5 text-[12px] text-[#8a9a94]">
                Must be unique across expense service categories.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#dfe8e4] pt-4">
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
              className="inline-flex min-w-[110px] items-center justify-center rounded-full bg-[#2e6f57] px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#255f49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Service"
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Main Content Component ────────────────────────────────────────────────────
export default function ExpenseServicesContent() {
  const [query, setQuery] = useState<ExpenseServicesQuery>({
    pageNumber: 1,
    pageSize: 10,
    isDeleted: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingService, setEditingService] = useState<ExpenseServiceItem | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<ExpenseServiceItem | null>(null);

  const { data, isLoading, isError, isFetching, refetch } = useExpenseServices(query);
  const deleteMutation = useDeleteExpenseService();

  function applySearch() {
    setQuery((prev) => ({
      ...prev,
      search: searchInput.trim() || undefined,
      pageNumber: 1,
    }));
  }

  function clearSearch() {
    setSearchInput("");
    setQuery((prev) => ({
      ...prev,
      search: undefined,
      pageNumber: 1,
    }));
  }

  function openCreatePanel() {
    setEditingService(null);
    setIsPanelOpen(true);
  }

  function openEditPanel(item: ExpenseServiceItem) {
    setEditingService(item);
    setIsPanelOpen(true);
  }

  function handleConfirmDelete() {
    if (!serviceToDelete) return;
    deleteMutation.mutate(serviceToDelete.id, {
      onSettled: () => {
        setServiceToDelete(null);
      },
    });
  }

  const items = data?.items ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, data?.totalPages ?? 1);
  const currentPage = query.pageNumber ?? 1;

  return (
    <div className="w-full min-w-0">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-[#d9a441]">
            Finance
          </p>
          <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#183c2f] lg:text-[32px]">
            Expense Services
          </h1>
          <p className="mt-1 text-[14px] text-[#667c74]">
            Manage expense service types used to categorize property and operational expenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/expenses"
            className="inline-flex h-10 items-center justify-center rounded-full border border-[#2e6f57] bg-white px-4 text-[14px] font-medium text-[#2e6f57] transition hover:bg-[#f4f9f7]"
          >
            Go to Expenses →
          </Link>
          <button
            type="button"
            onClick={openCreatePanel}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-5 text-[14px] font-medium text-white shadow-sm transition hover:bg-[#255f49] hover:shadow"
          >
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
            </svg>
            Add Expense Service
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#dfe8e4] bg-white px-3 transition focus-within:border-[#2e6f57] focus-within:ring-2 focus-within:ring-[#2e6f57]/10">
          <svg
            className="size-4 shrink-0 text-[#8a9a94]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.35-4.35" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            placeholder="Search expense services..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applySearch()}
            className="h-10 flex-1 bg-transparent text-[13px] text-[#183c2f] outline-none placeholder:text-[#aab4b0]"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              className="text-[12px] font-medium text-[#8a9a94] transition hover:text-[#183c2f]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={applySearch}
            className="shrink-0 rounded-lg bg-[#2e6f57] px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-[#255f49]"
          >
            Search
          </button>
        </div>

        {/* Page Size */}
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
          className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[13px] font-medium text-[#183c2f] outline-none focus:border-[#2e6f57]"
        >
          <option value={10}>10 / page</option>
          <option value={20}>20 / page</option>
          <option value={50}>50 / page</option>
        </select>

        {!isLoading && (
          <span className="rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-[#667c74] border border-[#dfe8e4]">
            {totalCount} Service{totalCount !== 1 ? "s" : ""}
            {isFetching ? " · Updating..." : ""}
          </span>
        )}
      </div>

      {/* Table Container */}
      <div className="w-full overflow-hidden rounded-2xl border border-[#dfe8e4] bg-white shadow-[0_8px_24px_rgba(31,77,61,0.05)]">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-[14px] text-[#8a9a94]">
            <span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
            Loading expense services...
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-[15px] font-medium text-[#183c2f]">
              Failed to load expense services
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
              No expense services found
            </p>
            <p className="mt-1 mb-6 max-w-sm text-[14px] text-[#667c74]">
              {query.search
                ? "Try adjusting or clearing your search query."
                : "Get started by creating your first expense service category."}
            </p>
            {!query.search && (
              <button
                type="button"
                onClick={openCreatePanel}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#255f49]"
              >
                Add Expense Service
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead className="border-b border-[#dfe8e4] bg-[#f8faf9] text-[12px] font-semibold uppercase tracking-wider text-[#667c74]">
                  <tr>
                    <th className="px-6 py-3.5">ID</th>
                    <th className="px-6 py-3.5">Service Name</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Created</th>
                    <th className="px-6 py-3.5">Updated</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f4f2] text-[14px]">
                  {items.map((item) => (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[#f8faf9]"
                    >
                      <td className="px-6 py-4 font-mono text-[13px] font-semibold text-[#2e6f57]">
                        #{item.id}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#183c2f]">
                        {item.name}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.isDeleted
                              ? "bg-red-50 text-red-700"
                              : "bg-[#eaf4ef] text-[#2e6f57]"
                          }`}
                        >
                          {item.isDeleted ? "Deleted" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[13px] text-[#667c74]">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-[#667c74]">
                        {formatDate(item.updatedAt)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditPanel(item)}
                            className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
                          >
                            Edit
                          </button>
                          {!item.isDeleted && (
                            <button
                              type="button"
                              onClick={() => setServiceToDelete(item)}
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

      {/* Create / Edit Slide-Over */}
      <ExpenseServiceFormPanel
        service={editingService}
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        onSaved={() => setIsPanelOpen(false)}
      />

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!serviceToDelete}
        title="Delete Expense Service"
        message={
          serviceToDelete
            ? `Are you sure you want to soft-delete "${serviceToDelete.name}"? Services with existing expenses cannot be deleted.`
            : ""
        }
        confirmText="Delete"
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setServiceToDelete(null)}
      />
    </div>
  );
}
