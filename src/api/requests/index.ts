import { httpClient } from "../core/httpClient";
import { ApiRoutes } from "../routes";
import {
  type Request,
  type SimReturningRequest,
  type SimHandlingRequest,
  type RequestCreator,
  REQUEST_TYPE,
  STEP,
  REQUEST_STATUS,
  REQUEST_WORKFLOW,
} from "../../types/request";

export interface GetRequestsParams {
  type: REQUEST_TYPE;
  step: STEP | REQUEST_WORKFLOW;
  status?: REQUEST_STATUS[];
  page?: number;
  limit?: number;
}

type LegacyGetRequestsPayload = {
  result: {
    message?: string;
    result: Request[];
    total?: number;
    page?: number;
    limit?: number;
  };
};

type ModernGetRequestsPayload = {
  result: {
    data: Request[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages?: number;
    };
  };
};

type GetRequestsPayload = LegacyGetRequestsPayload | ModernGetRequestsPayload;

export type RequestsResult = {
  message?: string;
  result: Request[];
  total: number;
  page: number;
  limit: number;
  totalPages?: number;
};

type RequestListResponse<T extends Request> =
  | {
      result: {
        message?: string;
        result: T[];
      };
    }
  | {
      result: T[];
    };

const normalizeRequestsResult = (
  payload: GetRequestsPayload
): RequestsResult => {
  if ("result" in payload) {
    const base: any = payload.result;
    if (base && Array.isArray(base.data)) {
      const pagination = base.pagination ?? {};
      return {
        message: base.message,
        result: base.data,
        total: pagination.total ?? base.data.length,
        page: pagination.page ?? 1,
        limit: pagination.limit ?? base.data.length,
        totalPages: pagination.totalPages,
      };
    }
    if (base && Array.isArray(base.result)) {
      return {
        message: base.message,
        result: base.result,
        total: base.total ?? base.result.length,
        page: base.page ?? 1,
        limit: base.limit ?? base.result.length,
      };
    }
  }

  return {
    result: [],
    total: 0,
    page: 1,
    limit: 0,
  };
};

export const getRequests = async (
  params: GetRequestsParams
): Promise<RequestsResult> => {
  try {
    const { data } = await httpClient.get<GetRequestsPayload>(
      ApiRoutes.requests.getRequests,
      { params }
    );
    return normalizeRequestsResult(data);
  } catch (error) {
    throw error;
  }
};

const fetchRequestList = async <T extends Request>(
  route: string
): Promise<T[]> => {
  try {
    const { data } = await httpClient.get<RequestListResponse<T>>(route);
    const payload = data.result as any;
    if (Array.isArray(payload)) {
      return payload;
    }
    if (payload && Array.isArray(payload.result)) {
      return payload.result;
    }
    if (payload && Array.isArray(payload.data)) {
      return payload.data;
    }
    return [];
  } catch (error) {
    throw error;
  }
};

export const getSupportReturnRequests = () =>
  fetchRequestList<SimReturningRequest>(
    ApiRoutes.requests.getSupportReturnRequests
  );

export const getJapanReturnRequests = () =>
  fetchRequestList<SimReturningRequest>(
    ApiRoutes.requests.getJapanReturnRequests
  );

export const getSupportHandlingRequests = () =>
  fetchRequestList<SimHandlingRequest>(
    ApiRoutes.requests.getSupportHandlingRequests
  );

export const getJapanHandlingRequests = () =>
  fetchRequestList<SimHandlingRequest>(
    ApiRoutes.requests.getJapanHandlingRequests
  );

const buildRequestPayload = (requestId: string) => ({ requestId });

export const approveReturnRequest = async (
  scope: "support" | "japan",
  requestId: string
) => {
  const route =
    scope === "support"
      ? ApiRoutes.requests.approveSupportReturn
      : ApiRoutes.requests.approveJapanReturn;
  await httpClient.patch(route, buildRequestPayload(requestId));
};

export const approveHandlingRequest = async (
  scope: "support" | "japan",
  requestId: string
) => {
  const route =
    scope === "support"
      ? ApiRoutes.requests.approveSupportHandle
      : ApiRoutes.requests.approveJapanHandle;
  await httpClient.patch(route, buildRequestPayload(requestId));
};

export const cancelRequest = async (requestId: string) => {
  await httpClient.patch(
    ApiRoutes.requests.cancelRequest,
    buildRequestPayload(requestId)
  );
};
export interface CreateReturnRequestPayload {
  orderCode: string;
  customerName: string;
  customerPhoneNumber: string;
  notice: string;
  returnReason: string;
  creator: RequestCreator;
}

type CreateReturnRequestResponse = {
  result: {
    message: string;
    result: Request;
  };
};

export const createReturnRequest = async (
  payload: CreateReturnRequestPayload
): Promise<Request> => {
  const { data } = await httpClient.post<CreateReturnRequestResponse>(
    ApiRoutes.requests.createReturn,
    payload
  );
  return data.result.result;
};

export interface CreateHandleRequestPayload {
  simId: string;
  action: "REISSUE" | "CANCELLED" | "UNLOCKED" | "CUT";
  notice: string;
  customerName: string;
  customerPhoneNumber: string;
  creator: RequestCreator;
}

type CreateHandleRequestResponse = {
  result: {
    message: string;
    result: Request;
  };
};

export const createHandleRequest = async (
  payload: CreateHandleRequestPayload
): Promise<Request> => {
  const { data } = await httpClient.post<CreateHandleRequestResponse>(
    ApiRoutes.requests.createHandle,
    payload
  );
  return data.result.result;
};
