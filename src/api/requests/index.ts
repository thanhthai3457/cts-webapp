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

const normalizeRequestsResult = (payload: GetRequestsPayload): RequestsResult => {
  if ('result' in payload) {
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
    // Return fake data for now
    return getFakeRequestsData(params);
  }
};

const fetchRequestList = async <T extends Request>(
  route: string,
  fallbackParams: GetRequestsParams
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
    return getFakeRequestsData(fallbackParams).result as T[];
  }
};

export const getSupportReturnRequests = () =>
  fetchRequestList<SimReturningRequest>(
    ApiRoutes.requests.getSupportReturnRequests,
    {
      type: REQUEST_TYPE.RETURN,
      step: STEP.SUPPORT,
      status: [REQUEST_STATUS.CREATED],
    }
  );

export const getJapanReturnRequests = () =>
  fetchRequestList<SimReturningRequest>(
    ApiRoutes.requests.getJapanReturnRequests,
    {
      type: REQUEST_TYPE.RETURN,
      step: REQUEST_WORKFLOW.JAPAN_CREATED,
      status: [REQUEST_STATUS.CREATED],
    }
  );

export const getSupportHandlingRequests = () =>
  fetchRequestList<SimHandlingRequest>(
    ApiRoutes.requests.getSupportHandlingRequests,
    {
      type: REQUEST_TYPE.SIM_HANDLING,
      step: STEP.SUPPORT,
      status: [REQUEST_STATUS.CREATED],
    }
  );

export const getJapanHandlingRequests = () =>
  fetchRequestList<SimHandlingRequest>(
    ApiRoutes.requests.getJapanHandlingRequests,
    {
      type: REQUEST_TYPE.SIM_HANDLING,
      step: STEP.JAPAN,
      status: [REQUEST_STATUS.CREATED],
    }
  );

const buildRequestPayload = (requestId: string) => ({ requestId });

export const approveReturnRequest = async (
  scope: 'support' | 'japan',
  requestId: string
) => {
  const route =
    scope === 'support'
      ? ApiRoutes.requests.approveSupportReturn
      : ApiRoutes.requests.approveJapanReturn;
  await httpClient.patch(route, buildRequestPayload(requestId));
};

export const approveHandlingRequest = async (
  scope: 'support' | 'japan',
  requestId: string
) => {
  const route =
    scope === 'support'
      ? ApiRoutes.requests.approveSupportHandle
      : ApiRoutes.requests.approveJapanHandle;
  await httpClient.patch(route, buildRequestPayload(requestId));
};

export const cancelRequest = async (requestId: string) => {
  await httpClient.patch(ApiRoutes.requests.cancelRequest, buildRequestPayload(requestId));
};

// Fake data generator
const getFakeRequestsData = (
  params: GetRequestsParams
): RequestsResult => {
  const {
    type,
    status,
    step,
    page = 1,
    limit = 10,
  } = params;
  const statusFilters = status && status.length > 0 ? status : undefined;

  if (type === REQUEST_TYPE.SIM_RETURNING) {
    const fakeData: SimReturningRequest[] = [
      {
        _id: "japan-sr-01",
        type: REQUEST_TYPE.SIM_RETURNING,
        step: STEP.JAPAN,
        status: REQUEST_STATUS.CREATED,
        orderCode: "CTS-JP-25-001",
        customerName: "Tanaka Yuki",
        customerPhoneNumber: "080-1111-2222",
        reason: "SIM lỗi",
        notice: "Khách phản ánh không lên mạng tại Tokyo",
        createdAt: Date.now() - 3600000,
        updatedAt: Date.now() - 3600000,
      },
      {
        _id: "japan-sr-02",
        type: REQUEST_TYPE.SIM_RETURNING,
        step: STEP.JAPAN,
        status: REQUEST_STATUS.CREATED,
        orderCode: "CTS-JP-25-002",
        customerName: "Suzuki Akira",
        customerPhoneNumber: "090-3333-4444",
        reason: "Không sử dụng nữa",
        notice: "Khách về nước",
        createdAt: Date.now() - 7200000,
        updatedAt: Date.now() - 7200000,
      },
      {
        _id: "japan-sr-03",
        type: REQUEST_TYPE.SIM_RETURNING,
        step: STEP.JAPAN,
        status: REQUEST_STATUS.CREATED,
        orderCode: "CTS-JP-25-003",
        customerName: "Yamamoto Kenji",
        customerPhoneNumber: "070-5555-6666",
        reason: "Đổi gói khác",
        notice: "",
        createdAt: Date.now() - 10800000,
        updatedAt: Date.now() - 10800000,
      },
    ];

    const filteredResult = fakeData.filter((item) => {
      const matchStatus = !statusFilters || statusFilters.includes(item.status);
      const matchStep = !step || item.step === step;
      return matchStatus && matchStep;
    });

    return {
      message: "Success",
      result: filteredResult,
      total: filteredResult.length,
      page,
      limit,
    };
  }

  if (type === REQUEST_TYPE.SIM_HANDLING) {
    const fakeData: SimHandlingRequest[] = [
      {
        _id: "japan-sh-01",
        type: REQUEST_TYPE.SIM_HANDLING,
        step: STEP.JAPAN,
        status: REQUEST_STATUS.CREATED,
        simNumber: "080-7777-8888",
        action: "UNLOCK",
        customerName: "Watanabe Mai",
        customerPhoneNumber: "080-7777-8888",
        notice: "Khách yêu cầu mở khóa sau khi thanh toán",
        createdAt: Date.now() - 1800000,
        updatedAt: Date.now() - 1800000,
      },
      {
        _id: "japan-sh-02",
        type: REQUEST_TYPE.SIM_HANDLING,
        step: STEP.JAPAN,
        status: REQUEST_STATUS.CREATED,
        simNumber: "ICCID: 8981200987654321098",
        action: "CANCEL",
        customerName: "Nakamura Ryo",
        customerPhoneNumber: "090-9999-0000",
        notice: "Hủy SIM do khách chuyển mạng khác",
        createdAt: Date.now() - 5400000,
        updatedAt: Date.now() - 5400000,
      },
    ];

    const filteredResult = fakeData.filter((item) => {
      const matchStatus = !statusFilters || statusFilters.includes(item.status);
      const matchStep = !step || item.step === step;
      return matchStatus && matchStep;
    });

    return {
      message: "Success",
      result: filteredResult,
      total: filteredResult.length,
      page,
      limit,
    };
  }

  if (type === REQUEST_TYPE.RETURN) {
    const fakeData: SimReturningRequest[] = [
      {
        _id: "warehouse-return-01",
        type: REQUEST_TYPE.RETURN,
        step: REQUEST_WORKFLOW.JAPAN_CREATED,
        status: REQUEST_STATUS.CREATED,
        orderCode: "RET-CTS-001",
        customerName: "Sato Haru",
        customerPhoneNumber: "080-1212-3434",
        reason: "Khách trả SIM tại kho",
        notice: "SIM còn nguyên",
        createdAt: Date.now() - 2 * 3600000,
        updatedAt: Date.now() - 2 * 3600000,
      },
      {
        _id: "warehouse-return-02",
        type: REQUEST_TYPE.RETURN,
        step: REQUEST_WORKFLOW.JAPAN_CREATED,
        status: REQUEST_STATUS.CREATED,
        orderCode: "RET-CTS-002",
        customerName: "Nguyen Van A",
        customerPhoneNumber: "090-5656-7878",
        reason: "SIM lỗi không dùng",
        notice: "Đã thu hồi từ sale",
        createdAt: Date.now() - 5 * 3600000,
        updatedAt: Date.now() - 5 * 3600000,
      },
    ];

    const filteredResult = fakeData.filter((item) => {
      const matchStatus = !statusFilters || statusFilters.includes(item.status);
      const matchStep = !step || item.step === step;
      return matchStatus && matchStep;
    });

    return {
      message: "Success",
      result: filteredResult,
      total: filteredResult.length,
      page,
      limit,
    };
  }

  return {
    message: "Success",
    result: [],
    total: 0,
    page,
    limit,
  };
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
  simNumber: string;
  action: string;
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
