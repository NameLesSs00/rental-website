import type { PaginatedResponse } from "@/lib/types/contact";

export interface OwnerItem {
  id: number;
  name: string;
  phone: string;
  age: number;
  email: string;
  isOwnerWebsite: boolean;
  address: string;
  isDeleted: boolean;
  createdAt: string;
  createdById: string | null;
  updatedAt: string | null;
  updatedById: string | null;
}

export interface OwnersQuery {
  search?: string;
  isDeleted?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

export interface CreateOwnerRequest {
  name: string;
  phone: string;
  age: number;
  email: string;
  isOwnerWebsite?: boolean;
  address: string;
}

export type UpdateOwnerRequest = CreateOwnerRequest;

export interface OwnerPropertySummary {
  id: string;
  name: string;
  code: string;
}

export interface OwnerPropertiesResponse {
  ownerId: number;
  ownerName: string;
  properties: PaginatedResponse<OwnerPropertySummary>;
}

export interface AssignOwnerPropertiesRequest {
  propertyIds: string[];
}

export interface AssignOwnerPropertiesResponse {
  ownerId: number;
  ownerName: string;
  assignedProperties: OwnerPropertySummary[];
  totalAssigned: number;
}

export interface ReplacePropertyOwnerRequest {
  newOwnerId: number;
}

export interface ReplacePropertyOwnerResponse {
  propertyId: string;
  propertyName: string;
  previousOwnerId: number;
  previousOwnerName: string;
  newOwnerId: number;
  newOwnerName: string;
}

export interface OwnerProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: string[] | Record<string, string[]>;
  message?: string;
}

export type OwnersListResponse =
  | PaginatedResponse<OwnerItem>
  | OwnerItem[]
  | {
      data?: PaginatedResponse<OwnerItem> | OwnerItem[] | null;
      items?: OwnerItem[];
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
