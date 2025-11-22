import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { ApiRoutes } from "../routes";
import { tokenManager } from "./tokenManager";
import { toApiError } from "./errors";

const BASE_URL =
  import.meta.env.MODE === "development"
    ? "http://localhost:3001"
    : import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3001";

interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

interface ExtendedAxiosRequestConfig<T = unknown>
  extends InternalAxiosRequestConfig<T> {
  _retry?: boolean;
}

const httpClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "Access-Control-Allow-Origin": "*",
  },
  fetchOptions: {
    credentials: "include",
    mode: "cors",
  },
});

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = tokenManager.getRefreshToken();

  if (!refreshToken) {
    tokenManager.clear();
    return null;
  }

  try {
    const { data } = await axios.post<RefreshResponse>(
      `${BASE_URL}${ApiRoutes.auth.refresh}`,
      { refreshToken },
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );

    tokenManager.setTokens({
      accessToken: data.accessToken ?? null,
      refreshToken: data.refreshToken ?? refreshToken,
    });

    return data.accessToken ?? null;
  } catch (error) {
    tokenManager.clear();
    return null;
  }
};

httpClient.interceptors.request.use((config) => {
  const token = tokenManager.getAccessToken();

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

httpClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | ExtendedAxiosRequestConfig
      | undefined;
    const status = error.response?.status;

    if (status === 401 && originalRequest && !originalRequest._retry) {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;

      if (newAccessToken && originalRequest.headers) {
        originalRequest._retry = true;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return httpClient(originalRequest);
      }

      return Promise.reject(toApiError(error));
    }

    return Promise.reject(toApiError(error));
  }
);

axios.defaults.baseURL = "http://13.229.230.244:3001";
axios.defaults.withCredentials = true;

export { httpClient, BASE_URL };
