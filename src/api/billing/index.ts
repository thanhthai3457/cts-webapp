import { httpClient } from "../core/httpClient";
import { ApiRoutes } from "../routes";

export interface BillingTimelineItem {
  time: string;
  label: string;
  monthlyPrice: number;
  totalMTranAmount: number;
  debt: number;
}

export interface CollectFeeOrder {
  _id: string;
  orderCode: string;
  draftId: string;
  relatedOrderCodes: string[];
  workflowStep: string;
  status: string;
  version: number;
  registrationType: string;
  productType: string;
  customerName: string;
  customerPhoneNumber: string;
  productPackageId: string;
  simDcmPlanId: string;
  callOptionId: string;
  activeDate: number | null;
  simExpiration: number | null;
  simExpirationNumber: string;
  simExpirationText: string | null;
  deliveryMethod: string;
  codPayment: number;
  zairyuCardKeys: string[];
  notice: string;
  totalStartPayment: number | null;
  monthlyFee: number;
  promotionCode: string;
  simPhoneNumber: string;
  iccid: string;
  imei: string;
  trackingNumber: string;
  createdAt: number;
  updatedAt: number;
  simId: string;
  sale: {
    _id: string;
    name: string;
    username: string;
  };
  sim: {
    _id: string;
    phoneNumber: string;
    iccid: string;
    imei: string;
    smartpitCode: string;
    monthlyPrice: number;
  };
  draftOrder: {
    _id: string;
    smartpitCode: string;
    saleId: string;
  } & Record<string, any>;
  billing: BillingTimelineItem[];
}

export interface CollectFeesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
}

export interface CollectFeesResult {
  data: CollectFeeOrder[];
  pagination: CollectFeesPagination;
}

export interface GetCollectFeesParams {
  page?: number;
  limit?: number;
  month?: number;
}

type CollectFeesResponse = {
  result?: {
    data?: CollectFeeOrder[];
    pagination?: CollectFeesPagination;
  };
};

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const DEFAULT_BILLING_LIMIT = 10;

export const getCollectFees = async (
  params: GetCollectFeesParams = {}
): Promise<CollectFeesResult> => {
  const { page = DEFAULT_PAGE, limit = DEFAULT_LIMIT, month = 6 } = params;
  const { data } = await httpClient.get<CollectFeesResponse>(
    ApiRoutes.billing.getCollectFees,
    { params: { page, limit, month } }
  );

  const payload = data?.result ?? {};
  return {
    data: payload.data ?? [],
    pagination: {
      page: payload.pagination?.page ?? page,
      limit: payload.pagination?.limit ?? limit,
      total: payload.pagination?.total ?? 0,
      totalPages: payload.pagination?.totalPages ?? 0,
    },
  };
};

export interface GetBillingOrdersParams {
  billingDate?: string;
  page?: number;
  limit?: number;
}

export interface BillingOrdersResult {
  data: CollectFeeOrder[];
  pagination: CollectFeesPagination;
}

type BillingOrdersResponse = {
  result?: {
    data?: CollectFeeOrder[];
    pagination?: CollectFeesPagination;
  };
};

export interface BillingChargeOrder {
  _id: string;
  orderCode: string;
  trackingNumber?: string;
  monthlyFee?: number;
  productType?: string;
  promotionCode?: string;
  registrationType?: string;
  productPackageId?: string;
  simDcmPlanId?: string;
  callOptionId?: string;
  iccid?: string;
  imei?: string;
  simPhoneNumber?: string;
}

export interface BillingChargeDraftOrder {
  _id: string;
  createdAt?: string | number;
  sale?: { name?: string };
  saleId?: string;
  affiliateNumber?: string;
  customerContactInformation?: string;
  mbd?: string;
  mdb?: string;
  smartpitCode?: string;
  receiveDate?: string | number;
  notice?: string;
  orders?: BillingChargeOrder[];
}

export interface BillingChargeSummary {
  totalMTrans: number;
  collected: number;
  debt: number;
}

export interface BillingChargeCustomer {
  customer: {
    _id: string;
    customerCode: string;
    customerName: string;
    address?: string;
    phoneNumber?: string;
  };
  draftOrders: BillingChargeDraftOrder[];
  billings: Record<string, BillingChargeSummary>;
}

export type BillingCharge = BillingChargeCustomer;

export interface GetBillingChargesParams {
  rangeOfMonth: number;
  page?: number;
  limit?: number;
}

export interface BillingChargesResult {
  data: BillingCharge[];
  pagination: CollectFeesPagination;
}

type BillingChargesResponse = {
  result?: {
    data?: BillingCharge[];
    pagination?: CollectFeesPagination;
  };
};

export const getBillingOrders = async (
  params: GetBillingOrdersParams
): Promise<BillingOrdersResult> => {
  const {
    billingDate,
    page = DEFAULT_PAGE,
    limit = DEFAULT_BILLING_LIMIT,
  } = params;

  const { data } = await httpClient.get<BillingOrdersResponse>(
    ApiRoutes.billing.getOwnBillingOrders,
    { params: { billingDate, page, limit } }
  );

  const payload = data?.result ?? {};
  return {
    data: payload.data ?? [],
    pagination: {
      page: payload.pagination?.page ?? page,
      limit: payload.pagination?.limit ?? limit,
      total: payload.pagination?.total ?? 0,
      totalPages: payload.pagination?.totalPages ?? 0,
    },
  };
};

export const getBillingCharges = async (
  params: GetBillingChargesParams
): Promise<BillingChargesResult> => {
  const {
    rangeOfMonth,
    page = DEFAULT_PAGE,
    limit = DEFAULT_BILLING_LIMIT,
  } = params;

  const { data } = await httpClient.get<BillingChargesResponse>(
    ApiRoutes.billing.getCharges,
    {
      params: { rangeOfMonth, page, limit },
    }
  );

  const payload = data?.result ?? {};
  return {
    data: payload.data ?? [],
    pagination: {
      page: payload.pagination?.page ?? page,
      limit: payload.pagination?.limit ?? limit,
      total: payload.pagination?.total ?? 0,
      totalPages: payload.pagination?.totalPages ?? 0,
    },
  };
};

export interface OrderBillingPayload {
  orderId: string;
  simId: string;
  billingDate: string;
  amount: number;
}

export const submitOrderBilling = async (payload: OrderBillingPayload) => {
  const { data } = await httpClient.post(
    ApiRoutes.billing.postOrderBilling,
    payload
  );

  return data;
};

export interface MarkCollectFailedPayload {
  orderId: string;
  reason?: string;
  billingDate: number;
}

export const markCollectFailed = async (payload: MarkCollectFailedPayload) => {
  const { data } = await httpClient.patch(
    ApiRoutes.billing.markCollectFailed,
    payload
  );
  return data;
};
