import type { PaginatedResponse } from "@/lib/types/contact";

export interface ExpenseItem {
  id: number;
  propertyId: string;
  propertyName: string;
  propertyCode: string;
  ownerId: number;
  ownerName: string;
  expenseServiceId: number;
  expenseServiceName: string;
  value: number;
  note: string;
  isChargedToCustomer: boolean;
  isDeleted: boolean;
  createdAt: string;
  createdById: string | null;
  updatedAt: string | null;
  updatedById: string | null;
}

export interface ExpensesQuery {
  propertyId?: string;
  ownerId?: number;
  expenseServiceId?: number;
  isChargedToCustomer?: boolean;
  isDeleted?: boolean;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface CreateExpenseRequest {
  propertyId: string;
  expenseServiceId: number;
  value: number;
  note: string;
}

export interface UpdateExpenseRequest {
  expenseServiceId: number;
  value: number;
  note: string;
}

export interface BulkExpenseLineItem {
  expenseServiceId: number;
  value: number;
  note: string;
}

export interface BulkCreateExpensesRequest {
  propertyId: string;
  expenses: BulkExpenseLineItem[];
}

export interface BulkCreatedExpenseItem {
  id: number;
  expenseServiceId: number;
  expenseServiceName: string;
  value: number;
  note: string;
  isChargedToCustomer: boolean;
}

export interface BulkCreateExpensesResponse {
  propertyId: string;
  totalCreated: number;
  totalValue: number;
  expenses: BulkCreatedExpenseItem[];
}

export interface ExpenseProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: string[] | Record<string, string[]>;
  message?: string;
}

export type ExpensesListResponse =
  | PaginatedResponse<ExpenseItem>
  | ExpenseItem[]
  | {
      data?: PaginatedResponse<ExpenseItem> | ExpenseItem[] | null;
      items?: ExpenseItem[];
      pageNumber?: number;
      pageSize?: number;
      totalCount?: number;
      totalPages?: number;
      hasPreviousPage?: boolean;
      hasNextPage?: boolean;
      isSuccess?: boolean;
      message?: string | null;
      errors?: string[];
      type?: number;
    };
