import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/api/axiosInstance";
import { toast } from "sonner";
import type { PaginatedResponse } from "@/lib/types/contact";
import type {
  ExpenseServiceItem,
  ExpenseServicesQuery,
  ExpenseServicesListResponse,
  CreateExpenseServiceRequest,
  UpdateExpenseServiceRequest,
  ProblemDetailsError,
} from "@/lib/types/expenseService";

const EXPENSE_SERVICES_KEY = "expense-services";

export function extractExpenseServiceError(err: unknown, fallback: string): string {
  const axiosErr = err as {
    response?: {
      data?: ProblemDetailsError | string;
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

function normalizeListResponse(
  raw: ExpenseServicesListResponse,
  query: ExpenseServicesQuery
): PaginatedResponse<ExpenseServiceItem> {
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

export function useExpenseServices(query: ExpenseServicesQuery) {
  return useQuery({
    queryKey: [EXPENSE_SERVICES_KEY, query],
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

      const { data } = await axiosInstance.get<ExpenseServicesListResponse>(
        "/api/ExpenseServices",
        { params }
      );
      return normalizeListResponse(data, query);
    },
    staleTime: 30 * 1000,
  });
}

export function useExpenseServiceById(id: number | null) {
  return useQuery({
    queryKey: [EXPENSE_SERVICES_KEY, id],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ExpenseServiceItem>(
        `/api/ExpenseServices/${id}`
      );
      return data;
    },
    enabled: id !== null && id > 0,
    staleTime: 30 * 1000,
  });
}

export function useCreateExpenseService() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (payload: CreateExpenseServiceRequest) => {
      const { data } = await axiosInstance.post<ExpenseServiceItem>(
        "/api/ExpenseServices",
        payload
      );
      return data;
    },
    onSuccess: () => {
      toast.success("Expense service created successfully.");
      queryClient.invalidateQueries({ queryKey: [EXPENSE_SERVICES_KEY] });
    },
    onError: (err) => {
      toast.error(extractExpenseServiceError(err, "Failed to create expense service."));
    },
  });
}

export function useUpdateExpenseService() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateExpenseServiceRequest;
    }) => {
      const { data } = await axiosInstance.put<ExpenseServiceItem>(
        `/api/ExpenseServices/${id}`,
        payload
      );
      return data;
    },
    onSuccess: () => {
      toast.success("Expense service updated successfully.");
      queryClient.invalidateQueries({ queryKey: [EXPENSE_SERVICES_KEY] });
    },
    onError: (err) => {
      toast.error(extractExpenseServiceError(err, "Failed to update expense service."));
    },
  });
}

export function useDeleteExpenseService() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (id: number) => {
      await axiosInstance.delete(`/api/ExpenseServices/${id}`);
    },
    onSuccess: () => {
      toast.success("Expense service deleted successfully.");
      queryClient.invalidateQueries({ queryKey: [EXPENSE_SERVICES_KEY] });
    },
    onError: (err) => {
      toast.error(extractExpenseServiceError(err, "Failed to delete expense service."));
    },
  });
}
