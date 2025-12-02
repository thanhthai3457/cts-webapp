import { SIMData, GetSIMsParams, GetSIMsResponse, SIMStats } from "@/types/sim";
import { httpClient } from "../core/httpClient";
import { ApiRoutes } from "../routes";
import type { SIM } from "@/types/sim";

type CreateSimsPayload = {
  message: string;
  sims: SIMData[];
};

type GetStatsPayload = {
  message: string;
  counts: SIMStats;
};

export const createSims = async (
  sims: SIMData[]
): Promise<{ sims: SIMData[]; message: string; createdCount: number }> => {
  const { data } = await httpClient.post<CreateSimsPayload>(
    ApiRoutes.sim.createSims,
    sims
  );
  return {
    sims: data.sims,
    message: data.message,
    createdCount: data.sims.length,
  };
};

export const getSims = async (
  params: GetSIMsParams
): Promise<GetSIMsResponse> => {
  const { data } = await httpClient.get<GetSIMsResponse>(ApiRoutes.sim.getSims, {
    params,
  });
  return data;
};

export const getSimCount = async (): Promise<SIMStats> => {
  const { data } = await httpClient.get<GetStatsPayload>(
    ApiRoutes.sim.getCount
  );
  return data.counts;
};

export const getTodayInputedSims = async (params: {
  page?: number;
  limit?: number;
}): Promise<GetSIMsResponse> => {
  const { data } = await httpClient.get<GetSIMsResponse>(
    ApiRoutes.sim.getTodayInputed,
    { params }
  );
  return data;
};

type SearchSimsResponse = SIM[]

export const searchSims = async (params: {
  searchType: string;
  searchValue: string;
}): Promise<SIM[]> => {
  const { data } = await httpClient.get<SearchSimsResponse>(
    ApiRoutes.sim.search,
    { params }
  );
  return data;
};
