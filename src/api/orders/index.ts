import { Order } from "../../types/order";
import { httpClient } from "../core/httpClient";
import { ApiRoutes } from "../routes";

export interface SaleInfo {
  name?: string;
  [key: string]: unknown;
}

export interface PendingOrder {
  _id: string | number;
  orderCode?: string;
  status?: string;
  customerName?: string;
  phoneNumber?: string;
  supportStatus?: string;
  sale?: SaleInfo | string | null;
  saleInfo?: SaleInfo | null;
  createdAt?: number;
  updatedAt?: number;
  [key: string]: unknown;
}

export interface SupportDraftOrderItem extends PendingOrder {
  registrationType?: string;
  productType?: string;
  productPackageId?: string;
  simDcmPlanId?: string;
  callOptionId?: string;
  activeDate?: number | string | null;
  simExpiration?: number | string | null;
  codPayment?: number;
  deliveryMethod?: string;
  notice?: string;
  simExpirationNumber?: string;
  totalStartPayment?: number;
  monthlyFee?: number;
  promotionCode?: string;
  zairyuCardKeys?: string[];
  zairyuCardUrls?: string[];
}

export interface SupportDraftOrder {
  _id: string | number;
  sale: SaleInfo;
  saleId: string;
  affiliateNumber: string;
  addressImage?: string;
  addressImageKey?: string;
  addressImageUrl?: string;
  cost?: number;
  startCollectFee?: string;
  customerId: string;
  quantity?: number;
  orders: SupportDraftOrderItem[];
  address: string;
  customerPhoneNumber: string;
  customerName: string;
  receiveDate?: string | number | null;
  deliveryTime?: string;
  initial?: string;
  customerContactInformation?: string;
  dealingChannel?: string;
  billImageKeys?: string[];
  billImageUrls?: string[];
  ctsvn?: string;
  mbd?: string;
  debt?: number;
  smartpitCode?: string;
  my050?: string;
  returnFormerProduct?: string;
  [key: string]: unknown;
}

export interface SupportOrderDetail extends Order {
  zairyuCardUrls?: string[];
}

type PendingOrdersPayload = {
  result: {
    message: string;
    result: PendingOrder[];
  };
};

type SupportDraftOrdersPagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type SupportPendingDraftOrdersPayload = {
  result: {
    data: SupportDraftOrder[];
    pagination: SupportDraftOrdersPagination;
    message?: string;
  };
};

export type SupportPendingDraftOrdersResult =
  SupportPendingDraftOrdersPayload["result"];

export const getPendingOrders = async (): Promise<PendingOrder[]> => {
  const { data } = await httpClient.get<PendingOrdersPayload>(
    ApiRoutes.support.getPendingOrders
  );
  return data.result.result;
};

export const getSupportPendingOrders = async (): Promise<
  SupportPendingDraftOrdersResult
> => {
  const { data } = await httpClient.get<SupportPendingDraftOrdersPayload>(
    ApiRoutes.support.getSupportPendingOrders
  );
  return data.result;
};

type SupportOrderDetailPayload = {
  result: SupportOrderDetail;
};

export const getSupportOrderDetail = async (
  orderId: string | number
): Promise<SupportOrderDetail> => {
  const { data } = await httpClient.get<SupportOrderDetailPayload>(
    `orders/${orderId}`
  );
  return data.result;
};

export const createDraftOrder = async (formData: FormData): Promise<void> => {
  await httpClient.post(ApiRoutes.support.createDraftOrder, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const updateDraftOrder = async (
  draftId: string | number,
  formData: FormData
) => {
  await httpClient.patch(ApiRoutes.support.updateDraftOrder(draftId), formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export interface JapanTeamOrder {
  _id: string | number;
  orderCode?: string;
  status?: string;
  japanStatus?: string;
  customerName?: string;
  phoneNumber?: string;
  affiliateNumber?: string;
  productPackageId?: string;
  simPhoneNumber?: string;
  simId?: string;
  trackingNumber?: string;
  workflowStep?: string;
  draftOrder?: Record<string, unknown>;
  [key: string]: unknown;
}

type SupportJapanOrdersPayload = {
  result:
    | JapanTeamOrder[]
    | {
        data?: JapanTeamOrder[];
        result?: JapanTeamOrder[];
        pagination?: {
          total: number;
          page: number;
          limit: number;
          totalPages?: number;
        };
      };
};

type JapanTeamOrdersPayload = {
  result: {
    message: string;
    result: JapanTeamOrder[];
  };
};

export type OrderStatusFilter = "PENDING" | "PROVIDED" | "EXPIRED";

export const getJapanTeamOrders = async (
  status?: OrderStatusFilter
): Promise<JapanTeamOrder[]> => {
  try {
    const params = status ? { status } : {};
    const { data } = await httpClient.get<JapanTeamOrdersPayload>(
      ApiRoutes.orders.getJapanTeamOrders,
      { params }
    );
    return data.result.result;
  } catch (error) {
    // Return empty array for now
    return [];
  }
};

type JapanOrdersPayload = {
  result: {
    data: JapanTeamOrder[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
};

export const getJapanOrders = async (
  status: OrderStatusFilter,
  page: number = 1,
  limit: number = 20
): Promise<{ orders: JapanTeamOrder[]; total: number; page: number; limit: number }> => {
  try {
    const { data } = await httpClient.get<JapanOrdersPayload>(
      ApiRoutes.orders.getJapanOrders,
      { params: { status, page, limit } }
    );
    return {
      orders: data.result.data,
      total: data.result.pagination.total,
      page: data.result.pagination.page,
      limit: data.result.pagination.limit,
    };
  } catch (error) {
    return { orders: [], total: 0, page: 1, limit: 20 };
  }
};

export type SupportJapanOrdersResult = {
  orders: JapanTeamOrder[];
  total: number;
  page: number;
  limit: number;
};

export const getSupportJapanOrders = async (
  page: number = 1,
  limit: number = 20
): Promise<SupportJapanOrdersResult> => {
  try {
    const { data } = await httpClient.get<SupportJapanOrdersPayload>(
      ApiRoutes.support.getSupportJapanOrders,
      { params: { page, limit } }
    );
    const payload = data.result;
    let orders: JapanTeamOrder[] = [];
    let pagination = { total: 0, page, limit };

    if (Array.isArray(payload)) {
      orders = payload;
      pagination = { total: payload.length, page, limit };
    } else if (payload) {
      if (Array.isArray(payload.data)) {
        orders = payload.data;
      } else if (Array.isArray(payload.result)) {
        orders = payload.result;
      }
      if (payload.pagination) {
        pagination = {
          total: payload.pagination.total,
          page: payload.pagination.page,
          limit: payload.pagination.limit,
        };
      }
    }

    return {
      orders,
      total: pagination.total,
      page: pagination.page,
      limit: pagination.limit,
    };
  } catch (error) {
    return { orders: [], total: 0, page: 1, limit };
  }
};

export const updateJapanSimPhoneNumber = async (payload: {
  orderId: string | number;
  simId: string;
}) => {
  await httpClient.patch(ApiRoutes.orders.updateJapanSimPhoneNumber, payload);
};

export const updateJapanTrackingNumber = async (payload: {
  _id: string | number;
  trackingNumber: string;
}) => {
  await httpClient.patch(ApiRoutes.orders.updateJapanTrackingNumber, payload);
};

export const sendJapanOrderToSupport = async (payload: {
  _id: string | number;
}) => {
  await httpClient.patch(ApiRoutes.orders.sendJapanOrderToSupport, payload);
};

export const updateJapanOrderStatus = async (payload: {
  _id: string | number;
  status: 'PENDING' | 'PROVIDED' | 'EXPIRED';
}) => {
  await httpClient.patch(ApiRoutes.orders.updateJapanOrderStatus, payload);
};

export interface SearchOrderForRequest {
  _id: string;
  orderCode: string;
  customerName: string;
  customerPhoneNumber: string;
  simPhoneNumber?: string;
}

type SearchOrdersPayload = {
  result: SearchOrderForRequest[];
};

export enum SearchOrderRequestType {
  SIM_ICCID_IMEI = 'SIM_ICCID_IMEI',
}

export const searchOrdersForRequest = async (
  searchValue: string,
  searchType?: SearchOrderRequestType
): Promise<SearchOrderForRequest[]> => {
  const { data } = await httpClient.get<SearchOrdersPayload>(
    ApiRoutes.orders.searchForRequest,
    { params: { searchValue, searchType } }
  );
  return data.result;
};

type AssistantCheckHistoryPayload<T = unknown> = {
  result: T;
};

export type AssistantSearchType = "ORDER_CODE";

export const checkAssistantOrderHistory = async <T = unknown>(params: {
  searchValue: string;
  searchType: AssistantSearchType;
}): Promise<T> => {
  const { data } = await httpClient.get<AssistantCheckHistoryPayload<T>>(
    ApiRoutes.orders.assistantCheckHistory,
    {
      params,
    }
  );
  return data.result;
};
