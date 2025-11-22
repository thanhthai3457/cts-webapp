import { httpClient } from '../core/httpClient'
import { ApiRoutes } from '../routes'

export interface SaleAccount {
  _id: string
  name: string
  username?: string
  phoneNumber?: string
}

interface SalesResponse {
  result: SaleAccount[]
}

export const getSales = async (): Promise<SaleAccount[]> => {
  const { data } = await httpClient.get<SalesResponse>(ApiRoutes.accounts.getSales)
  return data.result
}
