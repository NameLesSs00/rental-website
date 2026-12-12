import type { PaginatedResponse } from "@/lib/types/contact";

export type SettlementStatus = 1 | 2; // 1 = Pending, 2 = Delivered

export interface SettlementOwnerInfo {
  id: number;
  name: string;
  phone: string;
  email: string;
}

export interface SettlementBookingLine {
  bookingId: string;
  bookingNumber: string;
  checkIn: string;
  checkOut: string;
  status: string;
  savedOwnerAmount: number;
}

export interface SettlementExpenseLine {
  expenseId: number;
  expenseServiceId: number;
  expenseServiceName: string;
  savedValue: number;
  note: string;
  createdAtUtc: string;
  expenseCreatedAtUtc: string;
  isChargedToCustomer: boolean;
}

export interface SettlementListItem {
  id: number;
  propertyId: string;
  propertyName: string;
  ownerId: number;
  ownerName: string;
  ownerPhone: string;
  startDate: string;
  endDate: string;
  totalBookings: number;
  totalExpenses: number;
  netAmount: number;
  status: SettlementStatus | number;
  statusName: string;
  deliveredByOwnerId: number | null;
  deliveredByOwnerName: string | null;
  deliveredAt: string | null;
  createdAtUtc: string;
}

export interface SettlementDetails {
  id: number;
  propertyId: string;
  propertyName: string;
  owner: SettlementOwnerInfo;
  startDate: string;
  endDate: string;
  totalBookings: number;
  totalExpenses: number;
  netAmount: number;
  status: SettlementStatus | number;
  statusName: string;
  deliveredByOwner: SettlementOwnerInfo | null;
  deliveredAt: string | null;
  createdAtUtc: string;
  bookings: SettlementBookingLine[];
  expenses: SettlementExpenseLine[];
}

export interface SettlementsQuery {
  propertyId?: string;
  ownerId?: number;
  status?: SettlementStatus | number;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface CreateSettlementRequest {
  propertyId: string;
  startDate: string;
  endDate: string;
}

export interface SettlementReportSummary {
  totalSettlements: number;
  pendingSettlements: number;
  deliveredSettlements: number;
  totalBookings: number;
  totalExpenses: number;
  totalNetAmount: number;
}

export interface SettlementReportItem {
  settlementId: number;
  property: {
    id: string;
    name: string;
  };
  owner: SettlementOwnerInfo;
  startDate: string;
  endDate: string;
  totalBookings: number;
  totalExpenses: number;
  netAmount: number;
  status: string;
  deliveredAt: string | null;
  createdAtUtc: string;
  bookings: SettlementBookingLine[];
  expenses: SettlementExpenseLine[];
}

export interface SettlementReportPagination {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface SettlementReportData {
  summary: SettlementReportSummary;
  items: SettlementReportItem[];
  pagination: SettlementReportPagination;
}

export interface SettlementReportQuery {
  ownerId?: number;
  propertyId?: string;
  status?: SettlementStatus | number;
  startDate?: string;
  endDate?: string;
  pageNumber?: number;
  pageSize?: number;
}

export interface SettlementProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: string[] | Record<string, string[]>;
  message?: string;
}

export type SettlementsListResponse =
  | PaginatedResponse<SettlementListItem>
  | SettlementListItem[]
  | {
      data?: PaginatedResponse<SettlementListItem> | SettlementListItem[] | null;
      items?: SettlementListItem[];
      pageNumber?: number;
      pageSize?: number;
      totalCount?: number;
      totalPages?: number;
      hasPreviousPage?: boolean;
      hasNextPage?: boolean;
    };
