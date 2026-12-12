import type { PaginatedResponse } from "@/lib/types/contact";

export interface ExpenseServiceItem {
  id: number;
  name: string;
  isDeleted: boolean;
  createdAt: string;
  createdById: string | null;
  updatedAt: string | null;
  updatedById: string | null;
}

export interface ExpenseServicesQuery {
  search?: string;
  isDeleted?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export interface CreateExpenseServiceRequest {
  name: string;
}

export type UpdateExpenseServiceRequest = CreateExpenseServiceRequest;

export interface ProblemDetailsError {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: string[] | Record<string, string[]>;
  message?: string;
}

export type ExpenseServicesListResponse =
  | PaginatedResponse<ExpenseServiceItem>
  | ExpenseServiceItem[]
  | {
      data?: PaginatedResponse<ExpenseServiceItem> | ExpenseServiceItem[] | null;
      items?: ExpenseServiceItem[];
      pageNumber?: number;
      pageSize?: number;
      totalCount?: number;
      totalPages?: number;
      hasPreviousPage?: boolean;
      hasNextPage?: boolean;
    };
