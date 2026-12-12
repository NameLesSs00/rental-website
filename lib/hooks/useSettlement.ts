import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/api/axiosInstance";
import { toast } from "sonner";
import type { PaginatedResponse } from "@/lib/types/contact";
import type {
  SettlementListItem,
  SettlementDetails,
  SettlementsQuery,
  SettlementsListResponse,
  CreateSettlementRequest,
  SettlementReportData,
  SettlementReportQuery,
  SettlementProblemDetails,
} from "@/lib/types/settlement";

const SETTLEMENTS_KEY = "settlements";
const SETTLEMENT_REPORT_KEY = "settlement-report";

export function extractSettlementError(err: unknown, fallback: string): string {
  const axiosErr = err as {
    response?: {
      data?: SettlementProblemDetails | string;
    };
    message?: string;
  };

  const data = axiosErr.response?.data;
  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data && typeof data === "object") {
    if (data.detail) return data.detail;
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors[0];
    }
    if (data.errors && typeof data.errors === "object") {
      const firstFieldErrors = Object.values(data.errors).flat();
      if (firstFieldErrors.length > 0) return firstFieldErrors[0];
    }
    if (data.title) return data.title;
    if (data.message) return data.message;
  }

  return axiosErr.message || fallback;
}

function normalizeSettlementsResponse(
  raw: SettlementsListResponse,
  pageNumber = 1,
  pageSize = 10
): PaginatedResponse<SettlementListItem> {
  if (Array.isArray(raw)) {
    return {
      items: raw,
      pageNumber,
      pageSize,
      totalCount: raw.length,
      totalPages: Math.max(1, Math.ceil(raw.length / pageSize)),
      hasPreviousPage: pageNumber > 1,
      hasNextPage: false,
    };
  }

  const inner = "data" in raw && raw.data ? raw.data : raw;

  if (Array.isArray(inner)) {
    return {
      items: inner,
      pageNumber,
      pageSize,
      totalCount: inner.length,
      totalPages: Math.max(1, Math.ceil(inner.length / pageSize)),
      hasPreviousPage: pageNumber > 1,
      hasNextPage: false,
    };
  }

  const items = inner.items ?? [];
  const totalCount = inner.totalCount ?? items.length;
  const resolvedPageSize = inner.pageSize ?? pageSize;
  const totalPages =
    inner.totalPages ?? Math.max(1, Math.ceil(totalCount / resolvedPageSize));
  const resolvedPageNumber = inner.pageNumber ?? pageNumber;

  return {
    items,
    pageNumber: resolvedPageNumber,
    pageSize: resolvedPageSize,
    totalCount,
    totalPages,
    hasPreviousPage: inner.hasPreviousPage ?? resolvedPageNumber > 1,
    hasNextPage: inner.hasNextPage ?? resolvedPageNumber < totalPages,
  };
}

function buildSettlementFilterParams(
  query: SettlementsQuery | SettlementReportQuery
): Record<string, string | number> {
  const params: Record<string, string | number> = {
    pageNumber: query.pageNumber ?? 1,
    pageSize: query.pageSize ?? 10,
  };
  if (query.propertyId) params.propertyId = query.propertyId;
  if (query.ownerId !== undefined) params.ownerId = query.ownerId;
  if (query.status !== undefined) params.status = query.status;
  if (query.startDate) params.startDate = query.startDate;
  if (query.endDate) params.endDate = query.endDate;
  return params;
}

export function useSettlements(query: SettlementsQuery) {
  return useQuery({
    queryKey: [SETTLEMENTS_KEY, query],
    queryFn: async () => {
      const params = buildSettlementFilterParams(query);
      const { data } = await axiosInstance.get<SettlementsListResponse>(
        "/api/Settlements",
        { params }
      );
      return normalizeSettlementsResponse(
        data,
        query.pageNumber ?? 1,
        query.pageSize ?? 10
      );
    },
    staleTime: 30 * 1000,
  });
}

export function useSettlementById(id: number | null) {
  return useQuery({
    queryKey: [SETTLEMENTS_KEY, "detail", id],
    queryFn: async () => {
      const { data } = await axiosInstance.get<
        SettlementDetails | { data?: SettlementDetails }
      >(`/api/Settlements/${id}`);
      if (data && typeof data === "object" && "data" in data && data.data) {
        return data.data;
      }
      return data as SettlementDetails;
    },
    enabled: id !== null && id > 0,
    staleTime: 30 * 1000,
  });
}

export function usePropertySettlements(
  propertyId: string | null,
  query: { pageNumber?: number; pageSize?: number } = {}
) {
  return useQuery({
    queryKey: [SETTLEMENTS_KEY, "property", propertyId, query],
    queryFn: async () => {
      const { data } = await axiosInstance.get<SettlementsListResponse>(
        `/api/Settlements/property/${propertyId}`,
        {
          params: {
            pageNumber: query.pageNumber ?? 1,
            pageSize: query.pageSize ?? 10,
          },
        }
      );
      return normalizeSettlementsResponse(
        data,
        query.pageNumber ?? 1,
        query.pageSize ?? 10
      );
    },
    enabled: Boolean(propertyId),
    staleTime: 30 * 1000,
  });
}

export function useOwnerSettlements(
  ownerId: number | null,
  query: { pageNumber?: number; pageSize?: number } = {}
) {
  return useQuery({
    queryKey: [SETTLEMENTS_KEY, "owner", ownerId, query],
    queryFn: async () => {
      const { data } = await axiosInstance.get<SettlementsListResponse>(
        `/api/Settlements/owner/${ownerId}`,
        {
          params: {
            pageNumber: query.pageNumber ?? 1,
            pageSize: query.pageSize ?? 10,
          },
        }
      );
      return normalizeSettlementsResponse(
        data,
        query.pageNumber ?? 1,
        query.pageSize ?? 10
      );
    },
    enabled: ownerId !== null && ownerId > 0,
    staleTime: 30 * 1000,
  });
}

export function useCreateSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (payload: CreateSettlementRequest) => {
      const { data } = await axiosInstance.post<
        SettlementDetails | { data?: SettlementDetails }
      >("/api/Settlements", payload);
      if (data && typeof data === "object" && "data" in data && data.data) {
        return data.data;
      }
      return data as SettlementDetails;
    },
    onSuccess: () => {
      toast.success("Settlement created successfully.");
      queryClient.invalidateQueries({ queryKey: [SETTLEMENTS_KEY] });
      queryClient.invalidateQueries({ queryKey: [SETTLEMENT_REPORT_KEY] });
    },
    onError: (err) => {
      toast.error(extractSettlementError(err, "Failed to create settlement."));
    },
  });
}

export function useDeliverSettlement() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (id: number) => {
      const { data } = await axiosInstance.patch<
        SettlementDetails | { data?: SettlementDetails }
      >(`/api/Settlements/${id}/deliver`);
      if (data && typeof data === "object" && "data" in data && data.data) {
        return data.data;
      }
      return data as SettlementDetails;
    },
    onSuccess: (_res, id) => {
      toast.success("Settlement marked as delivered.");
      queryClient.invalidateQueries({ queryKey: [SETTLEMENTS_KEY] });
      queryClient.invalidateQueries({ queryKey: [SETTLEMENTS_KEY, "detail", id] });
      queryClient.invalidateQueries({ queryKey: [SETTLEMENT_REPORT_KEY] });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
    onError: (err) => {
      toast.error(extractSettlementError(err, "Failed to deliver settlement."));
    },
  });
}

export function useSettlementReport(
  query: SettlementReportQuery,
  enabled = true
) {
  return useQuery({
    queryKey: [SETTLEMENT_REPORT_KEY, query],
    queryFn: async () => {
      const params = buildSettlementFilterParams(query);
      const { data } = await axiosInstance.get<
        SettlementReportData | { data?: SettlementReportData }
      >("/api/Settlements/report", { params });
      if (data && typeof data === "object" && "data" in data && data.data) {
        return data.data;
      }
      return data as SettlementReportData;
    },
    enabled,
    staleTime: 30 * 1000,
  });
}

function parseContentDispositionFilename(disposition: string): string | null {
  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/^"|"$/g, ""));
    } catch {
      return utf8Match[1].trim().replace(/^"|"$/g, "");
    }
  }
  const filenameMatch = /filename="?([^";]+)"?/i.exec(disposition);
  return filenameMatch?.[1]?.trim() || null;
}

function downloadBlob(blob: Blob, filename: string) {
  if (typeof window === "undefined") return;
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 0);
}

export function useExportSettlementReportPdf() {
  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (query: Omit<SettlementReportQuery, "pageNumber" | "pageSize">) => {
      const params: Record<string, string | number> = {};
      if (query.propertyId) params.propertyId = query.propertyId;
      if (query.ownerId !== undefined) params.ownerId = query.ownerId;
      if (query.status !== undefined) params.status = query.status;
      if (query.startDate) params.startDate = query.startDate;
      if (query.endDate) params.endDate = query.endDate;

      const response = await axiosInstance.get<Blob>(
        "/api/Settlements/report/export/pdf",
        {
          params,
          responseType: "blob",
          headers: { Accept: "application/pdf" },
        }
      );

      const disposition = String(response.headers["content-disposition"] ?? "");
      const filename =
        parseContentDispositionFilename(disposition) ??
        `settlements-report-${new Date().toISOString().slice(0, 10)}.pdf`;

      downloadBlob(response.data, filename);
      return { filename };
    },
    onSuccess: ({ filename }) => {
      toast.success(`Downloaded ${filename}`);
    },
    onError: async (err: unknown) => {
      const axiosErr = err as { response?: { data?: Blob } };
      if (axiosErr.response?.data instanceof Blob) {
        try {
          const text = await axiosErr.response.data.text();
          const parsed = JSON.parse(text) as SettlementProblemDetails;
          toast.error(
            parsed.detail || parsed.title || "Failed to export settlement PDF."
          );
          return;
        } catch {
          // fall through
        }
      }
      toast.error(extractSettlementError(err, "Failed to export settlement PDF."));
    },
  });
}
