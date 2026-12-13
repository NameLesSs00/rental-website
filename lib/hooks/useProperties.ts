import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/lib/api/axiosInstance";
import { HOUSE_RENT_PROPERTY_TYPES, getPropertyTypeLabel } from "@/lib/utils/propertyUtils";
import type {
  Property,
  PropertyListItem,
  PropertyRequest,
  PropertyAddressRequest,
  PropertyListingDetailsRequest,
  PropertyImage,
  BulkDailyPricesRequest,
  DailyPriceCheckData,
  DailyPriceCheckRequest,
  PropertyApiResponse,
  PropertyAvailabilityData,
  PropertyAvailabilityRequest,
  PropertyDailyPricesData,
  PropertyDailyPricesRequest,
  PaginatedResponse,
  PropertyTypeCount,
} from "@/lib/types/property";
import {
  adminTranslationLocales,
  buildTranslationFromRecords,
  type LocaleRecord,
} from "@/lib/i18n/adminTranslations";

const KEY = "properties";

type PropertyQueryParams = {
  pageNumber?: number;
  pageSize?: number;
  [key: string]: unknown;
};

function getGroupedRentPropertyTypes(params: PropertyQueryParams) {
  const group = String(params.PropertyTypeGroup ?? params.propertyTypeGroup ?? "").toLowerCase();

  if (group === "houses") {
    return [...HOUSE_RENT_PROPERTY_TYPES];
  }

  const propertyTypes = params.PropertyTypes ?? params.propertyTypes;
  if (typeof propertyTypes !== "string") return [];

  return propertyTypes
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0);
}

function stripRentGroupParams(params: PropertyQueryParams) {
  const next = { ...params };
  delete next.PropertyTypeGroup;
  delete next.propertyTypeGroup;
  delete next.PropertyTypes;
  delete next.propertyTypes;
  delete next.CategoryId;
  delete next.categoryId;
  delete next.LocationName;
  delete next.locationName;
  return next;
}

function getRentCategoryId(params: PropertyQueryParams) {
  const categoryId = params.CategoryId ?? params.categoryId;
  return typeof categoryId === "string" && categoryId.trim() ? categoryId.trim() : "";
}

function getRentBedroomNo(params: PropertyQueryParams) {
  const bedroomNo = params.BedroomNo ?? params.bedroomNo;
  const value = typeof bedroomNo === "string" ? Number(bedroomNo) : typeof bedroomNo === "number" ? bedroomNo : NaN;
  return Number.isInteger(value) && value >= 0 ? value : null;
}

function hasServerRentFilters(params: PropertyQueryParams) {
  const clientOnlyKeys = new Set([
    "page",
    "pageNumber",
    "pageSize",
    "Currency",
    "currency",
    "from",
    "to",
    "MinCapacity",
    "minCapacity",
    "CategoryId",
    "categoryId",
    "BedroomNo",
    "bedroomNo",
    "LocationName",
    "locationName",
    "IsDeleted",
    "isDeleted",
  ]);

  return Object.entries(params).some(([key, value]) => {
    if (clientOnlyKeys.has(key)) return false;
    if (value === undefined || value === null || value === "") return false;
    return true;
  });
}

async function filterRentItemsByCategory(items: PropertyListItem[], categoryId: string) {
  if (!categoryId) return items;

  const details = await Promise.all(
    items.map(async (item) => {
      try {
        const { data } = await axiosInstance.get<PropertyApiResponse<Property>>(`/api/properties/${item.id}`);
        return data.data;
      } catch {
        return null;
      }
    }),
  );

  return items.filter((item, index) => details[index]?.category?.id === categoryId);
}

function filterRentItemsByBedroom(items: PropertyListItem[], bedroomNo: number | null) {
  if (bedroomNo === null) return items;
  return items.filter((item) => Number(item.bedroomNo) === bedroomNo);
}

function buildSinglePageResponse(items: PropertyListItem[], pageSize: number) {
  return {
    items,
    pageNumber: 1,
    pageSize: pageSize || items.length || 10,
    totalCount: items.length,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  };
}

// ── 1. List & Fetch ──────────────────────────────────────────────────────────
export interface AdminPropertiesQueryParams {
  searchTerm?: string;
  propertyType?: string | number;
  propertyStatus?: string | number;
  city?: string;
  isAvailable?: boolean | string;
  isFeatured?: boolean | string;
  isDeleted?: boolean | string;
  pageNumber?: number;
  pageSize?: number;
  fetchAllPages?: boolean;
}

export function useSearchProperties(params: { SearchTerm: string; PageNumber?: number; PageSize?: number }) {
  return useQuery({
    queryKey: [KEY, "search", params],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
        "/api/properties/search",
        { params: { PageNumber: 1, PageSize: 10, ...params } }
      );
      return data.data;
    },
    enabled: Boolean(params.SearchTerm?.trim()),
    staleTime: 30 * 1000,
  });
}

export function useAdminProperties(params: AdminPropertiesQueryParams = {}) {
  return useQuery({
    queryKey: [KEY, "admin-list", params],
    queryFn: async () => {
      const pageNumber = params.pageNumber || 1;
      const pageSize = params.pageSize || 10;
      const searchTerm = params.searchTerm?.trim();
      const isDeleted = params.isDeleted === true || params.isDeleted === "true";
      const fetchAllPages = params.fetchAllPages === true;
      const hasFilters = Boolean(
        searchTerm ||
        params.propertyType ||
        params.propertyStatus ||
        (params.isAvailable !== undefined && params.isAvailable !== "") ||
        (params.isFeatured !== undefined && params.isFeatured !== "")
      );

      if (!hasFilters) {
        const { data } = await axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
          "/api/properties",
          { params: { pageNumber, pageSize, IsDeleted: isDeleted } }
        );
        const firstPage = data.data;
        if (!fetchAllPages || !firstPage) return firstPage;

        let allItems = [...(firstPage.items ?? [])];
        const totalBackendPages = firstPage.totalPages ?? 1;
        if (totalBackendPages > 1) {
          const extraPages = await Promise.all(
            Array.from({ length: totalBackendPages - 1 }, (_, i) => i + 2).map((p) =>
              axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
                "/api/properties",
                { params: { pageNumber: p, pageSize, IsDeleted: isDeleted } }
              )
            )
          );
          for (const res of extraPages) {
            if (res.data?.data?.items) {
              allItems = allItems.concat(res.data.data.items);
            }
          }
        }

        return {
          ...firstPage,
          items: allItems,
          pageNumber: 1,
          pageSize: allItems.length,
          totalCount: allItems.length,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        };
      }

      // Fetch properties list to perform local filtering without N+1 requests
      const { data: firstPage } = await axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
        "/api/properties",
        { params: { pageNumber: 1, pageSize: 100, IsDeleted: isDeleted } }
      );

      let allItems: PropertyListItem[] = firstPage?.data?.items ? [...firstPage.data.items] : [];
      const totalBackendPages = firstPage?.data?.totalPages ?? 1;

      if (totalBackendPages > 1) {
        const extraPages = await Promise.all(
          Array.from({ length: totalBackendPages - 1 }, (_, i) => i + 2).map((p) =>
            axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
              "/api/properties",
              { params: { pageNumber: p, pageSize: 100, IsDeleted: isDeleted } }
            )
          )
        );
        for (const res of extraPages) {
          if (res.data?.data?.items) {
            allItems = allItems.concat(res.data.data.items);
          }
        }
      }

      let filtered = allItems;

      // 1. Search Term
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter((p) => {
          return (
            (p.name && p.name.toLowerCase().includes(term)) ||
            (p.code && p.code.toLowerCase().includes(term)) ||
            (p.propertyNumber && p.propertyNumber.toLowerCase().includes(term))
          );
        });
      }

      // 3. Property Type
      if (params.propertyType) {
        filtered = filtered.filter(
          (p) => String(p.propertyType) === String(params.propertyType)
        );
      }

      // 4. Property Status
      if (params.propertyStatus) {
        const statusTarget = String(params.propertyStatus).toLowerCase();
        filtered = filtered.filter((p) => {
          const statusVal = String((p as unknown as { propertyStatus?: unknown }).propertyStatus ?? "").toLowerCase();
          const statusName = String((p as unknown as { propertyStatusName?: unknown }).propertyStatusName ?? "").toLowerCase();

          if (statusTarget === "1" || statusTarget === "clean") {
            return statusVal === "1" || statusVal === "clean" || statusName === "clean";
          }
          if (statusTarget === "2" || statusTarget === "dirty") {
            return statusVal === "2" || statusVal === "dirty" || statusName === "dirty";
          }
          if (statusTarget === "3" || statusTarget === "maintenance") {
            return statusVal === "3" || statusVal === "maintenance" || statusName === "maintenance";
          }
          return statusVal === statusTarget || statusName === statusTarget;
        });
      }

      // 5. Availability
      if (params.isAvailable !== undefined && params.isAvailable !== "") {
        const availBool = params.isAvailable === true || params.isAvailable === "true";
        filtered = filtered.filter((p) => p.isAvailable === availBool);
      }

      // 6. Featured
      if (params.isFeatured !== undefined && params.isFeatured !== "") {
        const featBool = params.isFeatured === true || params.isFeatured === "true";
        filtered = filtered.filter((p) => p.isFeatured === featBool);
      }

      // 7. Local pagination
      const totalCount = filtered.length;
      const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
      const validPageNumber = Math.min(Math.max(1, pageNumber), totalPages);
      const startIndex = (validPageNumber - 1) * pageSize;
      const paginatedItems = filtered.slice(startIndex, startIndex + pageSize);

      return {
        items: paginatedItems,
        pageNumber: validPageNumber,
        pageSize,
        totalCount,
        totalPages,
        hasPreviousPage: validPageNumber > 1,
        hasNextPage: validPageNumber < totalPages,
      };
    },
    staleTime: 30 * 1000,
  });
}

export function useProperties(params: PropertyQueryParams = {}) {
  return useQuery({
    queryKey: [KEY, "list", params],
    queryFn: async () => {
      const requestedPageSize = params.pageSize ?? 10;
      const safePageSize = Math.min(requestedPageSize, 100);
      const { data } = await axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
        "/api/properties",
        { params: { pageNumber: 1, IsDeleted: false, ...params, pageSize: safePageSize } }
      );
      const firstPage = data.data;
      if (
        requestedPageSize >= 100 &&
        (params.pageNumber ?? 1) === 1 &&
        firstPage &&
        firstPage.totalPages > 1
      ) {
        const restPages = await Promise.all(
          Array.from({ length: firstPage.totalPages - 1 }, (_, i) => i + 2).map((p) =>
            axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
              "/api/properties",
              { params: { IsDeleted: false, ...params, pageNumber: p, pageSize: 100 } }
            )
          )
        );
        const allItems = [
          ...(firstPage.items ?? []),
          ...restPages.flatMap((res) => res.data.data?.items ?? []),
        ];
        return {
          ...firstPage,
          items: allItems,
          pageSize: allItems.length || safePageSize,
          totalPages: 1,
          hasNextPage: false,
        };
      }
      return firstPage;
    },
    staleTime: 30 * 1000,
  });
}

export function usePublicRentProperties(params: PropertyQueryParams = {}) {
  return useQuery({
    queryKey: [KEY, "public", params],
    queryFn: async () => {
      const shouldUseFilterEndpoint = hasServerRentFilters(params);
      const groupedTypes = getGroupedRentPropertyTypes(params);
      const categoryId = getRentCategoryId(params);
      const bedroomNo = getRentBedroomNo(params);
      const baseParams = stripRentGroupParams({ pageNumber: 1, pageSize: 10, IsDeleted: false, ...params });
      if (Number(baseParams.pageSize) > 100) {
        baseParams.pageSize = 100;
      }

      if (!shouldUseFilterEndpoint && groupedTypes.length === 0) {
        if (categoryId || bedroomNo !== null) {
          baseParams.pageNumber = 1;
          baseParams.pageSize = 100;
        }
        const { data } = await axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
          "/api/properties",
          { params: baseParams }
        );

        if (categoryId || bedroomNo !== null) {
          const categoryFilteredItems = await filterRentItemsByCategory(data.data?.items ?? [], categoryId);
          const filteredItems = filterRentItemsByBedroom(categoryFilteredItems, bedroomNo);
          return buildSinglePageResponse(filteredItems, Number(baseParams.pageSize) || 10);
        }

        return data.data;
      }

      if (categoryId || bedroomNo !== null) {
        baseParams.pageNumber = 1;
        baseParams.pageSize = 100;
        if (categoryId) {
          delete baseParams.City;
          delete baseParams.city;
        }
      }

      if (groupedTypes.length > 0) {
        delete baseParams.PropertyType;
        delete baseParams.propertyType;

        const responses = await Promise.all(
          groupedTypes.map((propertyType) =>
            axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
              "/api/properties/filter",
              { params: { ...baseParams, PropertyType: propertyType } },
            ),
          ),
        );

        const seen = new Set<string>();
        const items = responses.flatMap((response) => response.data.data?.items ?? []).filter((item) => {
          if (seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });

        const categoryFilteredItems = await filterRentItemsByCategory(items, categoryId);
        const filteredItems = filterRentItemsByBedroom(categoryFilteredItems, bedroomNo);

        return buildSinglePageResponse(filteredItems, Number(baseParams.pageSize) || 10);
      }

      const { data } = await axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyListItem>>>(
        "/api/properties/filter",
        { params: baseParams }
      );

      if (categoryId || bedroomNo !== null) {
        const categoryFilteredItems = await filterRentItemsByCategory(data.data?.items ?? [], categoryId);
        const filteredItems = filterRentItemsByBedroom(categoryFilteredItems, bedroomNo);
        return buildSinglePageResponse(filteredItems, Number(baseParams.pageSize) || 10);
      }

      return data.data;
    },
    staleTime: 30 * 1000,
  });
}

export function usePropertyById(id: string, locale?: string, currency?: string) {
  return useQuery({
    queryKey: [KEY, id, locale, currency],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PropertyApiResponse<Property>>(
        `/api/properties/${id}`,
        {
          params: currency ? { Currency: currency } : undefined,
          headers: locale ? { "Accept-Language": locale, "X-Locale": locale } : undefined,
        }
      );
      return data.data;
    },
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

export function usePropertyTranslations(id: string, enabled: boolean) {
  return useQuery({
    queryKey: [KEY, id, "translations"],
    queryFn: async () => {
      const entries = await Promise.all(
        adminTranslationLocales.map(async (locale) => {
          const { data } = await axiosInstance.get<PropertyApiResponse<Property>>(
            `/api/properties/${id}`,
            { headers: { "Accept-Language": locale, "X-Locale": locale } }
          );
          if (!data.data) throw new Error(`Property ${id} did not load for ${locale}`);
          return [locale, data.data] as const;
        })
      );
      const records = Object.fromEntries(entries) as LocaleRecord<Property>;
      return {
        records,
        property: records.en,
        name: buildTranslationFromRecords(records, (record) => record.name),
        description: buildTranslationFromRecords(records, (record) => record.description),
        address: {
          country: buildTranslationFromRecords(records, (record) => record.address?.country),
          city: buildTranslationFromRecords(records, (record) => record.address?.city),
          area: buildTranslationFromRecords(records, (record) => record.address?.area),
          street: buildTranslationFromRecords(records, (record) => record.address?.street),
        },
        listingDetails: {
          outdoorFacility: buildTranslationFromRecords(records, (record) => record.listingDetails?.outdoorFacility),
          cancellation: buildTranslationFromRecords(records, (record) => record.listingDetails?.cancellation),
        },
      };
    },
    enabled: Boolean(id && enabled),
    staleTime: 30 * 1000,
  });
}

export function usePropertyAvailability(propertyId: string, startDate: string, endDate: string) {
  return useQuery({
    queryKey: [KEY, "availability", propertyId, startDate, endDate],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PropertyApiResponse<PropertyAvailabilityData>>(
        `/api/properties/${propertyId}/availability`,
        { params: { startDate, endDate } }
      );
      return data.data;
    },
    enabled: !!propertyId && !!startDate && !!endDate,
    staleTime: 5 * 60 * 1000,
  });
}

export function useCheckPropertyAvailabilityRange() {
  return useMutation({
    mutationFn: async ({ propertyId, startDate, endDate }: PropertyAvailabilityRequest) => {
      const { data } = await axiosInstance.get<PropertyApiResponse<PropertyAvailabilityData>>(
        `/api/properties/${propertyId}/availability`,
        { params: { startDate, endDate } }
      );
      return data.data;
    },
  });
}

// ── 2. Create, Update, Delete ────────────────────────────────────────────────
export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: PropertyRequest) => {
      const { data } = await axiosInstance.post<PropertyApiResponse<Property>>("/api/properties", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Record<string, unknown> }) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<Property>>(`/api/properties/${id}`, payload);
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.delete<PropertyApiResponse<boolean>>(`/api/properties/${id}`);
      if (data && data.isSuccess === false) {
        throw new Error(data.errors?.[0] || data.message || "Could not delete property.");
      }
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
    },
  });
}

export function useRestoreProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<boolean>>(`/api/properties/${id}/restore`);
      if (data && data.isSuccess === false) {
        throw new Error(data.errors?.[0] || data.message || "Could not restore property.");
      }
      return data;
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
    },
  });
}

// ── 3. Toggles ───────────────────────────────────────────────────────────────
export function useUpdatePropertyAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isAvailable }: { id: string; isAvailable: boolean }) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<boolean>>(
        `/api/properties/${id}/availability`,
        isAvailable,
        { headers: { "Content-Type": "application/json" } }
      );
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
    },
  });
}

export function useUpdatePropertyStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: number }) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<boolean>>(
        `/api/properties/${id}/Status`,
        status,
        { headers: { "Content-Type": "application/json" } }
      );
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
    },
  });
}

export function useUpdatePropertyFeatured() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isFeatured }: { id: string; isFeatured: boolean }) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<boolean>>(
        `/api/properties/${id}/featured`,
        isFeatured,
        { headers: { "Content-Type": "application/json" } }
      );
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
    },
  });
}

// ── 4. Address & Listing Details ─────────────────────────────────────────────
export function useUpdatePropertyAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: PropertyAddressRequest }) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<boolean>>(`/api/properties/${id}/address`, payload);
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
    },
  });
}

export function useUpdatePropertyListingDetails() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: PropertyListingDetailsRequest }) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<boolean>>(
        `/api/properties/${id}/listing-details`,
        payload
      );
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
    },
  });
}

// ── 5. Images ────────────────────────────────────────────────────────────────
export function usePropertyImages(propertyId: string) {
  return useQuery({
    queryKey: [KEY, propertyId, "images"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PropertyApiResponse<PropertyImage[]>>(
        `/api/properties/${propertyId}/images`
      );
      return data.data ?? [];
    },
    enabled: !!propertyId,
    staleTime: 30 * 1000,
  });
}

export function useUploadPropertyImages() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) => {
      const { data } = await axiosInstance.post<PropertyApiResponse<PropertyImage[]>>(
        `/api/properties/${id}/images`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: [KEY, id] });
      queryClient.invalidateQueries({ queryKey: [KEY, id, "images"] });
    },
  });
}

export function useSetCoverImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ propertyId, imageId }: { propertyId: string; imageId: string }) => {
      const { data } = await axiosInstance.put<PropertyApiResponse<boolean>>(
        `/api/properties/${propertyId}/images/${imageId}/set-cover`
      );
      return data;
    },
    onSuccess: (_data, { propertyId }) => {
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId] });
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId, "images"] });
    },
  });
}

export function useDeletePropertyImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ imageId }: { propertyId: string; imageId: string }) => {
      const { data } = await axiosInstance.delete<PropertyApiResponse<boolean>>(`/api/properties/images/${imageId}`);
      return data;
    },
    onSuccess: (_data, { propertyId }) => {
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId] });
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId, "images"] });
    },
  });
}

// ── 6. Prices ────────────────────────────────────────────────────────────────
export function usePropertyDailyPrices({ propertyId, startDate, endDate }: PropertyDailyPricesRequest) {
  return useQuery({
    queryKey: [KEY, propertyId, "daily-prices", startDate, endDate],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PropertyApiResponse<PropertyDailyPricesData>>(
        `/api/properties/${propertyId}/daily-prices`,
        { params: { startDate, endDate } }
      );
      const resData = data.data;
      const prices = resData?.prices ?? resData?.dailyPrices ?? [];
      return {
        propertyId: resData?.propertyId ?? propertyId,
        prices,
        dailyPrices: prices,
      };
    },
    enabled: !!propertyId,
    staleTime: 30 * 1000,
  });
}

export function useBulkConfigureDailyPrices() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: BulkDailyPricesRequest;
    }) => {
      const { data } = await axiosInstance.post<PropertyApiResponse<boolean>>(
        `/api/properties/${propertyId}/daily-prices/bulk`,
        payload
      );
      return data;
    },
    onSuccess: (_data, { propertyId }) => {
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId] });
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId, "daily-prices"] });
    },
  });
}

export function useCheckPropertyDailyPrices() {
  return useMutation({
    mutationFn: async ({ propertyId, payload }: { propertyId: string; payload: DailyPriceCheckRequest }) => {
      const { data } = await axiosInstance.post<PropertyApiResponse<DailyPriceCheckData>>(
        `/api/properties/${propertyId}/daily-prices/check`,
        payload
      );
      return data.data;
    },
  });
}

export function useDeletePropertyDailyPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ propertyId, date }: { propertyId: string; date: string }) => {
      const { data } = await axiosInstance.delete<PropertyApiResponse<boolean>>(
        `/api/properties/${propertyId}/daily-prices/${date}`
      );
      return data;
    },
    onSuccess: (_data, { propertyId }) => {
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId] });
      queryClient.invalidateQueries({ queryKey: [KEY, propertyId, "daily-prices"] });
    },
  });
}

export function usePropertyTypes() {
  return useQuery({
    queryKey: [KEY, "propertyTypes"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<PropertyApiResponse<PaginatedResponse<PropertyTypeCount>>>(
        "/api/properties/propertytypes",
        { params: { pageNumber: 1, pageSize: 50 } }
      );
      return data.data?.items ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });
}
