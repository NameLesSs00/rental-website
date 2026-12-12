import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/api/axiosInstance";
import { toast } from "sonner";
import type { PaginatedResponse } from "@/lib/types/contact";
import type {
  OwnerItem,
  OwnersQuery,
  OwnersListResponse,
  CreateOwnerRequest,
  UpdateOwnerRequest,
  OwnerPropertiesResponse,
  AssignOwnerPropertiesRequest,
  AssignOwnerPropertiesResponse,
  ReplacePropertyOwnerRequest,
  ReplacePropertyOwnerResponse,
  OwnerProblemDetails,
} from "@/lib/types/owner";

const OWNERS_KEY = "owners";
const OWNER_PROPERTIES_KEY = "owner-properties";

export function extractOwnerError(err: unknown, fallback: string): string {
  const axiosErr = err as {
    response?: {
      data?: OwnerProblemDetails | string;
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

function normalizeOwnersResponse(
  raw: OwnersListResponse,
  query: OwnersQuery
): PaginatedResponse<OwnerItem> {
  const pageNumber = query.pageNumber ?? 1;
  const pageSize = query.pageSize ?? 10;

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

export function useOwners(query: OwnersQuery) {
  return useQuery({
    queryKey: [OWNERS_KEY, query],
    queryFn: async () => {
      const params: Record<string, string | number | boolean> = {
        pageNumber: query.pageNumber ?? 1,
        pageSize: query.pageSize ?? 10,
      };
      if (query.search?.trim()) {
        params.search = query.search.trim();
      }
      if (query.isDeleted !== undefined) {
        params.isDeleted = query.isDeleted;
      }

      const { data } = await axiosInstance.get<OwnersListResponse>("/api/Owners", {
        params,
      });
      return normalizeOwnersResponse(data, query);
    },
    staleTime: 30 * 1000,
  });
}

export function useOwnerById(id: number | null) {
  return useQuery({
    queryKey: [OWNERS_KEY, id],
    queryFn: async () => {
      const { data } = await axiosInstance.get<OwnerItem>(`/api/Owners/${id}`);
      return data;
    },
    enabled: id !== null && id > 0,
    staleTime: 30 * 1000,
  });
}

export function useCreateOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (payload: CreateOwnerRequest) => {
      const { data } = await axiosInstance.post<OwnerItem>("/api/Owners", payload);
      return data;
    },
    onSuccess: () => {
      toast.success("Owner created successfully.");
      queryClient.invalidateQueries({ queryKey: [OWNERS_KEY] });
    },
    onError: (err) => {
      toast.error(extractOwnerError(err, "Failed to create owner."));
    },
  });
}

export function useUpdateOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateOwnerRequest;
    }) => {
      const { data } = await axiosInstance.put<OwnerItem>(
        `/api/Owners/${id}`,
        payload
      );
      return data;
    },
    onSuccess: () => {
      toast.success("Owner updated successfully.");
      queryClient.invalidateQueries({ queryKey: [OWNERS_KEY] });
    },
    onError: (err) => {
      toast.error(extractOwnerError(err, "Failed to update owner."));
    },
  });
}

export function useDeleteOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (id: number) => {
      await axiosInstance.delete(`/api/Owners/${id}`);
    },
    onSuccess: () => {
      toast.success("Owner deleted successfully.");
      queryClient.invalidateQueries({ queryKey: [OWNERS_KEY] });
    },
    onError: (err) => {
      toast.error(extractOwnerError(err, "Failed to delete owner."));
    },
  });
}

export function useOwnerProperties(
  ownerId: number | null,
  query: { pageNumber?: number; pageSize?: number } = {}
) {
  return useQuery({
    queryKey: [OWNER_PROPERTIES_KEY, ownerId, query],
    queryFn: async () => {
      const { data } = await axiosInstance.get<
        OwnerPropertiesResponse | { data?: OwnerPropertiesResponse }
      >(`/api/Owners/${ownerId}/properties`, {
        params: {
          pageNumber: query.pageNumber ?? 1,
          pageSize: query.pageSize ?? 100,
        },
      });
      if (data && typeof data === "object" && "data" in data && data.data) {
        return data.data;
      }
      return data as OwnerPropertiesResponse;
    },
    enabled: ownerId !== null && ownerId > 0,
    staleTime: 30 * 1000,
  });
}

export function useAssignOwnerProperties() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async ({
      ownerId,
      payload,
    }: {
      ownerId: number;
      payload: AssignOwnerPropertiesRequest;
    }) => {
      const { data } = await axiosInstance.post<
        AssignOwnerPropertiesResponse | { data?: AssignOwnerPropertiesResponse }
      >(`/api/Owners/${ownerId}/assign-properties`, payload);
      if (data && typeof data === "object" && "data" in data && data.data) {
        return data.data;
      }
      return data as AssignOwnerPropertiesResponse;
    },
    onSuccess: (res, variables) => {
      const count = res?.totalAssigned ?? variables.payload.propertyIds.length;
      toast.success(
        `Assigned ${count} propert${count === 1 ? "y" : "ies"} to owner.`
      );
      queryClient.invalidateQueries({ queryKey: [OWNER_PROPERTIES_KEY, variables.ownerId] });
      queryClient.invalidateQueries({ queryKey: [OWNERS_KEY] });
    },
    onError: (err) => {
      toast.error(extractOwnerError(err, "Failed to assign properties."));
    },
  });
}

export function useReplacePropertyOwner() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: ReplacePropertyOwnerRequest;
    }) => {
      const { data } = await axiosInstance.put<
        ReplacePropertyOwnerResponse | { data?: ReplacePropertyOwnerResponse }
      >(`/api/PropertiesOwnership/${propertyId}/replace-owner`, payload);
      if (data && typeof data === "object" && "data" in data && data.data) {
        return data.data;
      }
      return data as ReplacePropertyOwnerResponse;
    },
    onSuccess: (res) => {
      const ownerText = res?.newOwnerName
        ? `Owner updated to ${res.newOwnerName}.`
        : "Property owner replaced successfully.";
      toast.success(ownerText);
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: [OWNERS_KEY] });
      queryClient.invalidateQueries({ queryKey: [OWNER_PROPERTIES_KEY] });
    },
    onError: (err) => {
      toast.error(extractOwnerError(err, "Failed to replace property owner."));
    },
  });
}
