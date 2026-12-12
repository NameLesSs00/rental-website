import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/api/axiosInstance";
import { toast } from "sonner";
import type { PaginatedResponse } from "@/lib/types/contact";
import type {
  ExpenseItem,
  ExpensesQuery,
  ExpensesListResponse,
  CreateExpenseRequest,
  UpdateExpenseRequest,
  BulkCreateExpensesRequest,
  BulkCreateExpensesResponse,
  ExpenseProblemDetails,
} from "@/lib/types/expense";

const EXPENSES_KEY = "expenses";

export function extractExpenseError(err: unknown, fallback: string): string {
  const axiosErr = err as {
    response?: {
      data?: ExpenseProblemDetails | string;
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

function normalizeExpensesResponse(
  raw: ExpensesListResponse,
  query: ExpensesQuery
): PaginatedResponse<ExpenseItem> {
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

export function useExpenses(query: ExpensesQuery) {
  return useQuery({
    queryKey: [EXPENSES_KEY, query],
    queryFn: async () => {
      const params: Record<string, string | number | boolean> = {
        pageNumber: query.pageNumber ?? 1,
        pageSize: query.pageSize ?? 10,
      };
      if (query.propertyId) params.propertyId = query.propertyId;
      if (query.ownerId !== undefined) params.ownerId = query.ownerId;
      if (query.expenseServiceId !== undefined) {
        params.expenseServiceId = query.expenseServiceId;
      }
      if (query.isChargedToCustomer !== undefined) {
        params.isChargedToCustomer = query.isChargedToCustomer;
      }
      if (query.isDeleted !== undefined) params.isDeleted = query.isDeleted;
      if (query.startDate) params.startDate = query.startDate;
      if (query.endDate) params.endDate = query.endDate;

      const { data } = await axiosInstance.get<ExpensesListResponse>(
        "/api/Expenses",
        { params }
      );
      return normalizeExpensesResponse(data, query);
    },
    staleTime: 30 * 1000,
  });
}

export function useExpenseById(id: number | null) {
  return useQuery({
    queryKey: [EXPENSES_KEY, id],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ExpenseItem>(`/api/Expenses/${id}`);
      return data;
    },
    enabled: id !== null && id > 0,
    staleTime: 30 * 1000,
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (payload: CreateExpenseRequest) => {
      const { data } = await axiosInstance.post<ExpenseItem>(
        "/api/Expenses",
        payload
      );
      return data;
    },
    onSuccess: () => {
      toast.success("Expense created successfully.");
      queryClient.invalidateQueries({ queryKey: [EXPENSES_KEY] });
    },
    onError: (err) => {
      toast.error(extractExpenseError(err, "Failed to create expense."));
    },
  });
}

export function useBulkCreateExpenses() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (payload: BulkCreateExpensesRequest) => {
      const { data } = await axiosInstance.post<BulkCreateExpensesResponse>(
        "/api/Expenses/bulk",
        payload
      );
      return data;
    },
    onSuccess: (res) => {
      const count = res?.totalCreated ?? 0;
      toast.success(
        count > 0
          ? `Created ${count} expense${count === 1 ? "" : "s"} successfully.`
          : "Bulk expenses created successfully."
      );
      queryClient.invalidateQueries({ queryKey: [EXPENSES_KEY] });
    },
    onError: (err) => {
      toast.error(extractExpenseError(err, "Failed to create bulk expenses."));
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateExpenseRequest;
    }) => {
      const { data } = await axiosInstance.put<ExpenseItem>(
        `/api/Expenses/${id}`,
        payload
      );
      return data;
    },
    onSuccess: () => {
      toast.success("Expense updated successfully.");
      queryClient.invalidateQueries({ queryKey: [EXPENSES_KEY] });
    },
    onError: (err) => {
      toast.error(extractExpenseError(err, "Failed to update expense."));
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    meta: { hideErrorToast: true },
    mutationFn: async (id: number) => {
      await axiosInstance.delete(`/api/Expenses/${id}`);
    },
    onSuccess: () => {
      toast.success("Expense deleted successfully.");
      queryClient.invalidateQueries({ queryKey: [EXPENSES_KEY] });
    },
    onError: (err) => {
      toast.error(extractExpenseError(err, "Failed to delete expense."));
    },
  });
}
