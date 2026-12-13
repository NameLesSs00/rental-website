"use client";

import { useEffect, useState } from "react";
import {
  useOwners,
  useReplacePropertyOwner,
  extractOwnerError,
} from "@/lib/hooks/useOwner";

export default function ReplacePropertyOwnerModal({
  property,
  isOpen,
  onClose,
  currentOwnerId,
  currentOwnerName,
}: {
  property: { id: string; name: string } | null;
  isOpen: boolean;
  onClose: () => void;
  currentOwnerId?: number | null;
  currentOwnerName?: string | null;
}) {
  const [search, setSearch] = useState("");
  const [selectedOwnerId, setSelectedOwnerId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const ownersQuery = useOwners({
    pageNumber: 1,
    pageSize: 100,
    search: search.trim() || undefined,
    isDeleted: false,
  });

  const replaceMutation = useReplacePropertyOwner();

  useEffect(() => {
    if (!isOpen) return;
    setSearch("");
    setSelectedOwnerId(null);
    setFormError(null);
  }, [isOpen, property?.id]);

  if (!isOpen || !property) return null;

  const owners = (ownersQuery.data?.items ?? []).filter(
    (owner) => owner.id !== currentOwnerId
  );
  const selectedOwner = owners.find((owner) => owner.id === selectedOwnerId);

  function handleConfirm() {
    if (!property || selectedOwnerId === null || replaceMutation.isPending) return;
    setFormError(null);

    const selectedOwner = owners.find((owner) => owner.id === selectedOwnerId);
    if (!selectedOwner) {
      setFormError("The selected owner is no longer available.");
      return;
    }

    replaceMutation.mutate(
      {
        propertyId: property.id,
        payload: { newOwnerId: selectedOwnerId },
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (err) => {
          setFormError(
            extractOwnerError(err, "Failed to replace property owner.")
          );
        },
      }
    );
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/45 transition-opacity"
        onClick={() => {
          if (!replaceMutation.isPending) onClose();
        }}
      />

      <div className="fixed left-1/2 top-1/2 z-[60] flex max-h-[88vh] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#dfe8e4] px-6 py-5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d9a441]">
              Ownership
            </p>
            <h3 className="mt-0.5 text-[18px] font-semibold text-[#183c2f]">
              Replace Property Owner
            </h3>
            <p className="mt-1 text-[13px] font-medium text-[#667c74]">
              {property.name}
            </p>
          </div>
          <button
            type="button"
            disabled={replaceMutation.isPending}
            onClick={onClose}
            className="grid size-8 shrink-0 place-items-center rounded-full text-[#8a9a94] transition hover:bg-[#f5f7f6] hover:text-[#183c2f] disabled:opacity-50"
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

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
              {formError}
            </div>
          )}

          {currentOwnerName && (
            <div className="rounded-xl border border-[#dfe8e4] bg-[#f8faf9] px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#8a9a94]">
                Current Owner
              </p>
              <p className="mt-1 text-[13px] font-semibold text-[#183c2f]">
                {currentOwnerName}
              </p>
            </div>
          )}

          {selectedOwner && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-[12px] font-semibold text-amber-900">
                Transfer confirmation
              </p>
              <p className="mt-1 text-[12px] leading-5 text-amber-800">
                Replace {currentOwnerName || "the current owner"} with {selectedOwner.name} for{" "}
                {property.name}. This changes property ownership immediately.
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="replace-owner-search"
              className="mb-1.5 block text-[13px] font-medium text-[#183c2f]"
            >
              Select New Owner
            </label>
            <input
              id="replace-owner-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search owners by name, email, or phone..."
              className="h-11 w-full rounded-xl border border-[#dfe8e4] bg-white px-4 text-[14px] text-[#183c2f] outline-none transition placeholder:text-[#aab4b0] focus:border-[#2e6f57] focus:ring-2 focus:ring-[#2e6f57]/10"
            />
          </div>

          <div className="max-h-80 overflow-y-auto rounded-xl border border-[#dfe8e4] bg-white">
            {ownersQuery.isLoading ? (
              <div className="flex items-center justify-center py-8 text-[13px] text-[#8a9a94]">
                <span className="mr-2 inline-block size-4 animate-spin rounded-full border-2 border-[#dfe8e4] border-t-[#2e6f57]" />
                Loading owners...
              </div>
            ) : owners.length === 0 ? (
              <p className="px-4 py-6 text-center text-[13px] text-[#667c74]">
                No owners found.
              </p>
            ) : (
              <ul className="divide-y divide-[#f0f4f2]">
                {owners.map((owner) => {
                  const isSelected = selectedOwnerId === owner.id;
                  return (
                    <li key={owner.id}>
                      <label
                        className={`flex cursor-pointer items-center gap-3.5 px-4 py-3.5 text-[14px] transition ${
                          isSelected ? "bg-[#f4f9f7]" : "hover:bg-[#f8faf9]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="newOwnerId"
                          checked={isSelected}
                          onChange={() => setSelectedOwnerId(owner.id)}
                          className="size-4 accent-[#2e6f57]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium text-[#183c2f]">
                              {owner.name}
                            </span>
                            <span className="font-mono text-[12px] font-semibold text-[#2e6f57]">
                              #{owner.id}
                            </span>
                          </div>
                          <span className="block truncate text-[12px] text-[#667c74]">
                            {owner.email} · {owner.phone}
                          </span>
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#dfe8e4] px-6 py-4">
          <button
            type="button"
            disabled={replaceMutation.isPending}
            onClick={onClose}
            className="rounded-full px-4 py-2 text-[13px] font-medium text-[#667c74] transition hover:bg-[#f5f7f6] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedOwnerId === null || replaceMutation.isPending}
            onClick={handleConfirm}
            className="inline-flex min-w-[130px] items-center justify-center rounded-full bg-[#2e6f57] px-5 py-2 text-[13px] font-medium text-white transition hover:bg-[#255f49] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {replaceMutation.isPending ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              "Replace Owner"
            )}
          </button>
        </div>
      </div>
    </>
  );
}
