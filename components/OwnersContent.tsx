"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  useOwners,
  useCreateOwner,
  useUpdateOwner,
  useDeleteOwner,
  useOwnerProperties,
  useReplacePropertyOwner,
  extractOwnerError,
} from "@/lib/hooks/useOwner";
import { useOwnerSettlements } from "@/lib/hooks/useSettlement";
import { useAdminProperties } from "@/lib/hooks/useProperties";
import type { OwnerItem, OwnersQuery } from "@/lib/types/owner";
import ConfirmModal from "./ConfirmModal";
import ReplacePropertyOwnerModal from "./admin/ReplacePropertyOwnerModal";

function transferQueueStatusText(
  item: { status: "queued" | "transferred" | "failed"; error?: string }
) {
  if (item.status === "queued") return "Queued";
  if (item.status === "transferred") return "Transferred";
  return item.error || "Failed";
}

function transferQueueStatusClass(status: "queued" | "transferred" | "failed") {
  if (status === "transferred") return "text-emerald-700";
  if (status === "failed") return "text-red-600";
  return "text-[#667c74]";
}

function transferQueueDotClass(status: "queued" | "transferred" | "failed") {
  if (status === "transferred") return "size-2 shrink-0 rounded-full bg-emerald-500";
  if (status === "failed") return "size-2 shrink-0 rounded-full bg-red-500";
  return "size-2 shrink-0 rounded-full bg-amber-400";
}

// ── Create / Edit Owner Slide-Over Panel ──────────────────────────────────────
function OwnerFormPanel({
  owner,
  isOpen,
  onClose,
  onSaved,
}: {
  owner: OwnerItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEditing = !!owner;
  const createMutation = useCreateOwner();
  const updateMutation = useUpdateOwner();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState<string>("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setName(owner?.name ?? "");
    setPhone(owner?.phone ?? "");
    setAge(owner?.age ? String(owner.age) : "");
    setEmail(owner?.email ?? "");
    setAddress(owner?.address ?? "");
  }, [isOpen, owner]);

  if (!isOpen) return null;

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const parsedAge = Number(age);
  const isFormValid =
    name.trim().length > 0 &&
    phone.trim().length > 0 &&
    email.trim().length > 0 &&
    address.trim().length > 0 &&
    Number.isFinite(parsedAge) &&
    parsedAge > 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid || isSaving) return;
    setFormError(null);

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      age: parsedAge,
      email: email.trim(),
      address: address.trim(),
    };

    if (isEditing && owner) {
      updateMutation.mutate(
        { id: owner.id, payload },
        {
          onSuccess: () => onSaved(),
          onError: (err) => {
            setFormError(extractOwnerError(err, "Failed to update owner."));
          },
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => onSaved(),
        onError: (err) => {
          setFormError(extractOwnerError(err, "Failed to create owner."));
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
            {isEditing ? "Edit Owner" : "Add Owner"}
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

            <div>
              <label
                htmlFor="owner-name"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="owner-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sayed Ahmed"
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
              />
            </div>

            <div>
              <label
                htmlFor="owner-phone"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                id="owner-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +201010101010"
                className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label
                  htmlFor="owner-age"
                  className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
                >
                  Age <span className="text-red-500">*</span>
                </label>
                <input
                  id="owner-age"
                  type="number"
                  required
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="35"
                  className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="owner-email"
                  className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  id="owner-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@example.com"
                  className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="owner-address"
                className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
              >
                Address <span className="text-red-500">*</span>
              </label>
              <textarea
                id="owner-address"
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, District, City"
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
              className="inline-flex min-w-[110px] items-center justify-center rounded-full bg-[#2e6f57] px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#255f49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Owner"
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Owner Properties & Assignment Slide-Over Panel ────────────────────────────
function OwnerPropertiesPanel({
  owner,
  isOpen,
  onClose,
}: {
  owner: OwnerItem | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [panelTab, setPanelTab] = useState<"properties" | "settlements">("properties");
  const [propsPage, setPropsPage] = useState(1);
  const [settlementsPage, setSettlementsPage] = useState(1);
  const [propertySearch, setPropertySearch] = useState("");
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferQueue, setTransferQueue] = useState<
    Array<{
      id: string;
      name: string;
      status: "queued" | "transferred" | "failed";
      error?: string;
    }>
  >([]);
  const [transferConfirmIds, setTransferConfirmIds] = useState<string[] | null>(null);
  const transferQueueRef = useRef<
    Array<{ id: string; name: string; status: "queued" | "transferred" | "failed"; error?: string }>
  >([]);
  const transferPumpRunningRef = useRef(false);
  const [propertyToReplace, setPropertyToReplace] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const ownerPropertiesQuery = useOwnerProperties(isOpen && owner ? owner.id : null, {
    pageNumber: propsPage,
    pageSize: 100,
  });

  const ownerSettlementsQuery = useOwnerSettlements(
    isOpen && owner && panelTab === "settlements" ? owner.id : null,
    { pageNumber: settlementsPage, pageSize: 10 }
  );

  const availablePropertiesQuery = useAdminProperties({
    pageNumber: 1,
    pageSize: 100,
    fetchAllPages: true,
    searchTerm: propertySearch.trim() || undefined,
    isDeleted: false,
  });

  const replaceOwnerMutation = useReplacePropertyOwner();

  useEffect(() => {
    if (!isOpen) return;
    setPanelTab("properties");
    setPropsPage(1);
    setSettlementsPage(1);
    setPropertySearch("");
    setSelectedPropertyIds([]);
    setAssignError(null);
    setIsTransferring(false);
    setPropertyToReplace(null);
    setTransferQueue([]);
    transferQueueRef.current = [];
    setTransferConfirmIds(null);
  }, [isOpen, owner?.id]);

  if (!isOpen || !owner) return null;

  const ownedItems = ownerPropertiesQuery.data?.properties?.items ?? [];
  const ownedTotal = ownerPropertiesQuery.data?.properties?.totalCount ?? 0;
  const ownedTotalPages = Math.max(
    1,
    ownerPropertiesQuery.data?.properties?.totalPages ?? 1
  );

  const candidateProperties = availablePropertiesQuery.data?.items ?? [];
  const ownedIdSet = new Set(ownedItems.map((p) => p.id));

  function updateTransferQueueItem(
    propertyId: string,
    patch: Partial<(typeof transferQueue)[number]>
  ) {
    const nextQueue = transferQueueRef.current.map((item) =>
      item.id === propertyId ? { ...item, ...patch } : item
    );
    transferQueueRef.current = nextQueue;
    setTransferQueue(nextQueue);
  }

  async function runTransferQueue() {
    if (transferPumpRunningRef.current || !owner) return;
    transferPumpRunningRef.current = true;
    setIsTransferring(true);

    while (true) {
      const nextItem = transferQueueRef.current.find(
        (item) => item.status === "queued"
      );
      if (!nextItem) break;

      try {
        await replaceOwnerMutation.mutateAsync({
          propertyId: nextItem.id,
          payload: { newOwnerId: owner.id },
        });
        updateTransferQueueItem(nextItem.id, {
          status: "transferred",
          error: undefined,
        });
        setSelectedPropertyIds((current) =>
          current.filter((id) => id !== nextItem.id)
        );
      } catch (err) {
        const message = extractOwnerError(
          err,
          "Failed to replace property ownership."
        );
        updateTransferQueueItem(nextItem.id, {
          status: "failed",
          error: message,
        });
      }
    }

    transferPumpRunningRef.current = false;
    setIsTransferring(false);
  }

  function queuePropertyTransfers(propertyIds: string[]) {
    if (!owner || propertyIds.length === 0) return;

    const availableById = new Map(candidateProperties.map((property) => [property.id, property]));
    const queuedIds = new Set(transferQueueRef.current.map((item) => item.id));
    const additions = propertyIds
      .filter((propertyId) => !ownedIdSet.has(propertyId) && !queuedIds.has(propertyId))
      .map((propertyId) => {
        const property = availableById.get(propertyId);
        return {
          id: propertyId,
          name: property?.name || propertyId,
          status: "queued" as const,
        };
      });

    if (additions.length === 0) return;
    setAssignError(null);
    const nextQueue = [...transferQueueRef.current, ...additions];
    transferQueueRef.current = nextQueue;
    setTransferQueue(nextQueue);
    void runTransferQueue();
  }

  function requestPropertyTransfers(propertyIds: string[]) {
    const transferableIds = propertyIds.filter((id) => !ownedIdSet.has(id));
    if (transferableIds.length === 0) return;
    setTransferConfirmIds(transferableIds);
  }

  function retryFailedTransfers() {
    if (isTransferring) return;
    const nextQueue = transferQueueRef.current.map((item) =>
      item.status === "failed"
        ? { ...item, status: "queued" as const, error: undefined }
        : item
    );
    transferQueueRef.current = nextQueue;
    setTransferQueue(nextQueue);
    void runTransferQueue();
  }

  function togglePropertySelection(propertyId: string) {
    if (ownedIdSet.has(propertyId)) return;
    setSelectedPropertyIds((prev) =>
      prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId]
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 transition-opacity"
        onClick={() => {
          if (!isTransferring) onClose();
        }}
      />

      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#dfe8e4] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9a441]">
              Owner #{owner.id}
            </p>
            <h2 className="text-[18px] font-semibold text-[#183c2f]">
              {owner.name}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/expenses?ownerId=${owner.id}`}
              className="rounded-lg border border-[#dfe8e4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
            >
              Expenses
            </Link>
            <Link
              href={`/admin/settlements?ownerId=${owner.id}`}
              className="rounded-lg border border-[#d9e7e1] bg-[#f4f9f7] px-2.5 py-1 text-[11px] font-medium text-[#2e6f57] transition hover:bg-[#e6f2ed]"
            >
              Settlements
            </Link>
            <button
              type="button"
              disabled={isTransferring}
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

        {/* Panel Tabs */}
        <div className="flex gap-2 border-b border-[#dfe8e4] bg-[#f8faf9] px-6 py-2.5 text-[13px]">
          <button
            type="button"
            onClick={() => setPanelTab("properties")}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              panelTab === "properties"
                ? "bg-[#2e6f57] text-white shadow-sm"
                : "text-[#667c74] hover:text-[#183c2f]"
            }`}
          >
            Assigned Properties ({ownedTotal})
          </button>
          <button
            type="button"
            onClick={() => setPanelTab("settlements")}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              panelTab === "settlements"
                ? "bg-[#2e6f57] text-white shadow-sm"
                : "text-[#667c74] hover:text-[#183c2f]"
            }`}
          >
            Settlement History
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {panelTab === "settlements" ? (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-[#183c2f]">
                  Historical Settlements
                </h3>
                <Link
                  href={`/admin/settlements?ownerId=${owner.id}`}
                  className="text-[12px] font-medium text-[#2e6f57] hover:underline"
                >
                  Open in Settlements →
                </Link>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#dfe8e4] bg-[#f8faf9]">
                {ownerSettlementsQuery.isLoading ? (
                  <div className="flex items-center justify-center py-10 text-[13px] text-[#8a9a94]">
                    <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
                    Loading settlement history...
                  </div>
                ) : !(ownerSettlementsQuery.data?.items?.length) ? (
                  <p className="px-4 py-8 text-center text-[13px] text-[#667c74]">
                    No settlements recorded for this owner yet.
                  </p>
                ) : (
                  <>
                    <ul className="divide-y divide-[#e8efec] bg-white">
                      {ownerSettlementsQuery.data.items.map((st) => (
                        <li
                          key={st.id}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-[#183c2f]">
                              #{st.id} · {st.propertyName}
                            </p>
                            <p className="text-[11px] text-[#667c74]">
                              {new Date(st.startDate).toLocaleDateString()} →{" "}
                              {new Date(st.endDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p
                              className={`font-semibold ${
                                st.netAmount >= 0
                                  ? "text-[#2e6f57]"
                                  : "text-red-600"
                              }`}
                            >
                              ${st.netAmount.toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </p>
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                st.status === 1
                                  ? "bg-[#fff8ec] text-[#b7791f]"
                                  : "bg-[#eaf4ef] text-[#2e6f57]"
                              }`}
                            >
                              {st.statusName || (st.status === 1 ? "Pending" : "Delivered")}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                    {(ownerSettlementsQuery.data.totalPages ?? 1) > 1 && (
                      <div className="flex items-center justify-between border-t border-[#dfe8e4] px-4 py-2.5 text-[12px] text-[#667c74]">
                        <span>
                          Page {settlementsPage} of{" "}
                          {ownerSettlementsQuery.data.totalPages}
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={settlementsPage <= 1}
                            onClick={() =>
                              setSettlementsPage((p) => Math.max(1, p - 1))
                            }
                            className="rounded border border-[#dfe8e4] bg-white px-2.5 py-1 font-medium text-[#183c2f] disabled:opacity-45"
                          >
                            Prev
                          </button>
                          <button
                            type="button"
                            disabled={
                              settlementsPage >=
                              (ownerSettlementsQuery.data.totalPages ?? 1)
                            }
                            onClick={() =>
                              setSettlementsPage((p) =>
                                Math.min(
                                  ownerSettlementsQuery.data?.totalPages ?? 1,
                                  p + 1
                                )
                              )
                            }
                            className="rounded border border-[#dfe8e4] bg-white px-2.5 py-1 font-medium text-[#183c2f] disabled:opacity-45"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          ) : (
            <>
          {/* Current Owned Properties */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[#183c2f]">
                Assigned Properties ({ownedTotal})
              </h3>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#dfe8e4] bg-[#f8faf9]">
              {ownerPropertiesQuery.isLoading ? (
                <div className="flex items-center justify-center py-8 text-[13px] text-[#8a9a94]">
                  <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
                  Loading properties...
                </div>
              ) : ownedItems.length === 0 ? (
                <p className="px-4 py-6 text-center text-[13px] text-[#667c74]">
                  No properties assigned to this owner yet.
                </p>
              ) : (
                <>
                  <div className="max-h-[320px] overflow-y-auto scrollbar-thin scrollbar-track-[#f8faf9] scrollbar-thumb-[#dfe8e4] hover:scrollbar-thumb-[#c5d0cb]">
                    <ul className="divide-y divide-[#e8efec] bg-white">
                      {ownedItems.map((prop) => (
                        <li
                          key={prop.id}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="block truncate font-medium text-[#183c2f]">
                              {prop.name}
                            </span>
                            <span className="font-mono text-[11px] text-[#2e6f57]">
                              {prop.code || "—"}
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <Link
                              href={`/admin/expenses?propertyId=${prop.id}`}
                              className="rounded-lg border border-[#dfe8e4] bg-white px-2 py-1 text-[11px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
                            >
                              Expenses
                            </Link>
                            <Link
                              href={`/admin/settlements?propertyId=${prop.id}`}
                              className="rounded-lg border border-[#dfe8e4] bg-white px-2 py-1 text-[11px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
                            >
                              Settle
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                setPropertyToReplace({ id: prop.id, name: prop.name })
                              }
                              className="rounded-lg border border-[#d9e7e1] bg-[#f4f9f7] px-2.5 py-1 text-[11px] font-medium text-[#2e6f57] transition hover:bg-[#e6f2ed]"
                            >
                              Replace Owner
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {ownedTotalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-[#dfe8e4] px-4 py-2.5 text-[12px] text-[#667c74]">
                      <span>
                        Page {propsPage} of {ownedTotalPages}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={propsPage <= 1}
                          onClick={() => setPropsPage((p) => Math.max(1, p - 1))}
                          className="rounded border border-[#dfe8e4] bg-white px-2.5 py-1 font-medium text-[#183c2f] disabled:opacity-45"
                        >
                          Prev
                        </button>
                        <button
                          type="button"
                          disabled={propsPage >= ownedTotalPages}
                          onClick={() =>
                            setPropsPage((p) => Math.min(ownedTotalPages, p + 1))
                          }
                          className="rounded border border-[#dfe8e4] bg-white px-2.5 py-1 font-medium text-[#183c2f] disabled:opacity-45"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Assign Multiple Properties */}
          <section className="border-t border-[#dfe8e4] pt-5">
            <h3 className="mb-1 text-[14px] font-semibold text-[#183c2f]">
              Assign Properties
            </h3>
            <p className="mb-3 text-[12px] text-[#667c74]">
              Select one or more properties to assign to {owner.name}. All properties are shown by default.
            </p>

            {assignError && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                <p>{assignError}</p>
              </div>
            )}

            {transferQueue.length > 0 && (
              <div className="mb-3 overflow-hidden rounded-xl border border-[#dfe8e4]">
                <div className="flex items-center justify-between border-b border-[#dfe8e4] bg-[#f8faf9] px-3 py-2">
                  <p className="text-[12px] font-semibold text-[#183c2f]">Transfer Queue</p>
                  {transferQueue.some((item) => item.status === "failed") && (
                    <button
                      type="button"
                      disabled={isTransferring}
                      onClick={retryFailedTransfers}
                      className="text-[11px] font-semibold text-[#2e6f57] hover:underline disabled:opacity-50"
                    >
                      Retry failed
                    </button>
                  )}
                </div>
                <ul className="max-h-32 divide-y divide-[#f0f4f2] overflow-y-auto">
                  {transferQueue.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 px-3 py-2 text-[12px]">
                      <span className={transferQueueDotClass(item.status)} />
                      <span className="min-w-0 flex-1 truncate text-[#183c2f]">{item.name}</span>
                      <span className={transferQueueStatusClass(item.status)}>
                        {transferQueueStatusText(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <input
                type="text"
                placeholder="Search properties by name or code..."
                value={propertySearch}
                onChange={(e) => setPropertySearch(e.target.value)}
                className="h-10 min-w-[200px] flex-1 rounded-xl border border-[#dfe8e4] bg-white px-3.5 text-[13px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
              />
              {propertySearch && (
                <button
                  type="button"
                  onClick={() => setPropertySearch("")}
                  className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[12px] font-medium text-[#667c74] transition hover:bg-[#f5f7f6]"
                >
                  Clear Search
                </button>
              )}
              {candidateProperties.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const unownedIds = candidateProperties
                        .filter((p) => !ownedIdSet.has(p.id))
                        .map((p) => p.id);
                      setSelectedPropertyIds(unownedIds);
                    }}
                    className="h-10 rounded-xl border border-[#d9e7e1] bg-[#f4f9f7] px-3 text-[12px] font-medium text-[#2e6f57] transition hover:bg-[#e6f2ed]"
                  >
                    Select All ({candidateProperties.filter((p) => !ownedIdSet.has(p.id)).length})
                  </button>
                  {selectedPropertyIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedPropertyIds([])}
                      className="h-10 rounded-xl border border-[#dfe8e4] bg-white px-3 text-[12px] font-medium text-[#667c74] transition hover:bg-[#f5f7f6]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="max-h-64 overflow-y-auto rounded-xl border border-[#dfe8e4] bg-white">
              {availablePropertiesQuery.isLoading ? (
                <div className="flex items-center justify-center py-8 text-[13px] text-[#8a9a94]">
                  <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
                  Loading available properties...
                </div>
              ) : candidateProperties.length === 0 ? (
                <p className="px-4 py-6 text-center text-[13px] text-[#667c74]">
                  No properties match your search.
                </p>
              ) : (
                <ul className="divide-y divide-[#f0f4f2]">
                  {candidateProperties.map((prop) => {
                    const isChecked = selectedPropertyIds.includes(prop.id);
                    const isAlreadyOwned = ownedIdSet.has(prop.id);
                    return (
                      <li key={prop.id}>
                        <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5 text-[13px] transition hover:bg-[#f8faf9]">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isAlreadyOwned}
                            onChange={() => togglePropertySelection(prop.id)}
                            className="size-4 rounded border-[#cbd7d2] text-[#2e6f57] accent-[#2e6f57] disabled:cursor-not-allowed"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="block truncate font-medium text-[#183c2f]">
                              {prop.name}
                            </span>
                            {prop.city && (
                              <span className="block text-[11px] text-[#8a9a94]">
                                {prop.city}
                              </span>
                            )}
                          </div>
                          {isAlreadyOwned ? (
                            <span className="rounded-full bg-[#eaf4ef] px-2 py-0.5 text-[10px] font-semibold text-[#2e6f57]">
                              Assigned
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                requestPropertyTransfers([prop.id]);
                              }}
                              className="rounded-md border border-[#d9e7e1] bg-[#f4f9f7] px-2 py-0.5 text-[10px] font-semibold text-[#2e6f57] transition hover:bg-[#e6f2ed] disabled:opacity-50"
                            >
                              Transfer
                            </button>
                          )}
                          <span className="rounded-md bg-[#f5f7f6] px-2 py-0.5 font-mono text-[11px] text-[#2e6f57]">
                            {prop.code || prop.propertyNumber || "—"}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#dfe8e4] px-6 py-4">
          <span className="text-[12px] text-[#667c74]">
            {selectedPropertyIds.length} selected
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={isTransferring}
              onClick={onClose}
              className="rounded-full px-4 py-2 text-[13px] font-medium text-[#667c74] transition hover:bg-[#f5f7f6]"
            >
              Close
            </button>
            <button
              type="button"
              disabled={
                selectedPropertyIds.length === 0
              }
              onClick={() => requestPropertyTransfers(selectedPropertyIds)}
              className="inline-flex min-w-[140px] items-center justify-center rounded-full bg-[#2e6f57] px-5 py-2 text-[13px] font-medium text-white transition hover:bg-[#255f49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Transfer Selected
            </button>
          </div>
        </div>
      </div>

      <ReplacePropertyOwnerModal
        property={propertyToReplace}
        isOpen={!!propertyToReplace}
        onClose={() => setPropertyToReplace(null)}
        currentOwnerId={owner.id}
        currentOwnerName={owner.name}
      />
      <ConfirmModal
        isOpen={transferConfirmIds !== null}
        title="Transfer Property Ownership"
        message={
          transferConfirmIds
            ? `Replace the current owner for ${transferConfirmIds.length} property${transferConfirmIds.length === 1 ? "" : "ies"} and assign ${transferConfirmIds.length === 1 ? "it" : "them"} to ${owner.name}?`
            : ""
        }
        confirmText="Transfer"
        cancelText="Cancel"
        onCancel={() => setTransferConfirmIds(null)}
        onConfirm={() => {
          if (!transferConfirmIds) return;
          const ids = transferConfirmIds;
          setTransferConfirmIds(null);
          queuePropertyTransfers(ids);
        }}
      />
    </>
  );
}

// ── Main Content Component ────────────────────────────────────────────────────
export default function OwnersContent() {
  const [query, setQuery] = useState<OwnersQuery>({
    pageNumber: 1,
    pageSize: 10,
    isDeleted: false,
  });

  const [searchInput, setSearchInput] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<OwnerItem | null>(null);
  const [propertiesOwner, setPropertiesOwner] = useState<OwnerItem | null>(null);
  const [ownerToDelete, setOwnerToDelete] = useState<OwnerItem | null>(null);

  const { data, isLoading, isError, isFetching, refetch } = useOwners(query);
  const deleteMutation = useDeleteOwner();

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
    setEditingOwner(null);
    setIsFormOpen(true);
  }

  function openEditPanel(owner: OwnerItem) {
    setEditingOwner(owner);
    setIsFormOpen(true);
  }

  function handleConfirmDelete() {
    if (!ownerToDelete) return;
    deleteMutation.mutate(ownerToDelete.id, {
      onSettled: () => {
        setOwnerToDelete(null);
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
            Management
          </p>
          <h1 className="mt-1 text-[26px] font-semibold leading-tight text-[#183c2f] lg:text-[32px]">
            Owners
          </h1>
          <p className="mt-1 text-[14px] text-[#667c74]">
            Manage property owners and assign properties to each owner.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreatePanel}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-5 text-[14px] font-medium text-white shadow-sm transition hover:bg-[#255f49] hover:shadow"
        >
          <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
          </svg>
          Add Owner
        </button>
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
            placeholder="Search owners by name, email, or phone..."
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
          <span className="rounded-full border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#667c74]">
            {totalCount} Owner{totalCount !== 1 ? "s" : ""}
            {isFetching ? " · Updating..." : ""}
          </span>
        )}
      </div>

      {/* Table */}
      <div className="w-full overflow-hidden rounded-2xl border border-[#dfe8e4] bg-white shadow-[0_8px_24px_rgba(31,77,61,0.05)]">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-[14px] text-[#8a9a94]">
            <span className="mr-2 inline-block size-5 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
            Loading owners...
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-[15px] font-medium text-[#183c2f]">
              Failed to load owners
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
              No owners found
            </p>
            <p className="mt-1 mb-6 max-w-sm text-[14px] text-[#667c74]">
              {query.search
                ? "Try adjusting or clearing your search query."
                : "Get started by adding your first property owner."}
            </p>
            {!query.search && (
              <button
                type="button"
                onClick={openCreatePanel}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[#2e6f57] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#255f49]"
              >
                Add Owner
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
                <thead className="border-b border-[#dfe8e4] bg-[#f8faf9] text-[12px] font-semibold uppercase tracking-wider text-[#667c74]">
                  <tr>
                    <th className="px-6 py-3.5">ID</th>
                    <th className="px-6 py-3.5">Name</th>
                    <th className="px-6 py-3.5">Phone</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Age</th>
                    <th className="px-6 py-3.5">Website Owner</th>
                    <th className="px-6 py-3.5">Address</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f4f2] text-[14px]">
                  {items.map((item) => (
                    <tr key={item.id} className="transition hover:bg-[#f8faf9]">
                      <td className="px-6 py-4 font-mono text-[13px] font-semibold text-[#2e6f57]">
                        #{item.id}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#183c2f]">
                        {item.name}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-[#40544c]">
                        {item.phone || "—"}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-[#40544c]">
                        {item.email || "—"}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-[#40544c]">
                        {item.age || "—"}
                      </td>
                      <td className="px-6 py-4 text-[13px]">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.isOwnerWebsite
                              ? "bg-[#eaf4ef] text-[#2e6f57]"
                              : "bg-[#f1f3f2] text-[#667c74]"
                          }`}
                        >
                          {item.isOwnerWebsite ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="max-w-[200px] truncate px-6 py-4 text-[13px] text-[#667c74]">
                        {item.address || "—"}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPropertiesOwner(item)}
                            className="rounded-lg border border-[#d9e7e1] bg-[#f4f9f7] px-3 py-1.5 text-[12px] font-medium text-[#2e6f57] transition hover:bg-[#e6f2ed]"
                          >
                            Properties
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditPanel(item)}
                            className="rounded-lg border border-[#dfe8e4] bg-white px-3 py-1.5 text-[12px] font-medium text-[#183c2f] transition hover:border-[#2e6f57] hover:text-[#2e6f57]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setOwnerToDelete(item)}
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-[12px] font-medium text-red-700 transition hover:bg-red-100"
                          >
                            Delete
                          </button>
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
      <OwnerFormPanel
        owner={editingOwner}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaved={() => setIsFormOpen(false)}
      />

      {/* Owner Properties & Assignment Slide-Over */}
      <OwnerPropertiesPanel
        owner={propertiesOwner}
        isOpen={!!propertiesOwner}
        onClose={() => setPropertiesOwner(null)}
      />

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={!!ownerToDelete}
        title="Delete Owner"
        message={
          ownerToDelete
            ? `Are you sure you want to soft-delete "${ownerToDelete.name}"? The default admin owner or owners with assigned properties cannot be deleted.`
            : ""
        }
        confirmText="Delete"
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setOwnerToDelete(null)}
      />
    </div>
  );
}
