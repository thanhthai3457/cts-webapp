export enum REQUEST_TYPE {
  SIM_RETURNING = 'SIM_RETURNING',
  SIM_HANDLING = 'SIM_HANDLING',
  RETURN = 'RETURN',
}

export enum STEP {
  JAPAN = 'JAPAN',
  SUPPORT = 'SUPPORT',
  SALE = 'SALE',
}

export enum REQUEST_STATUS {
  CREATED = 'CREATED',
  PROCESSING = 'PROCESSING',
  APPROVED = 'APPROVED',
  EXPIRED = 'EXPIRED',
  DECLINED = 'DECLINED',
}

export enum REQUEST_WORKFLOW {
  SALE_CREATED = 'SALE_CREATED',
  SUPPORT_CREATED = 'SUPPORT_CREATED',
  JAPAN_CREATED = 'JAPAN_CREATED',
  DECLINED = 'DECLINED',
}

export type RequestCreator = 'SALE' | 'SUPPORT' | 'JAPAN'

export interface SimReturningRequest {
  _id: string
  type: REQUEST_TYPE.SIM_RETURNING | REQUEST_TYPE.RETURN
  step?: STEP | REQUEST_WORKFLOW
  workflowStep?: REQUEST_WORKFLOW
  status: REQUEST_STATUS
  creator?: RequestCreator
  isDeleted?: boolean
  deletedAt?: number | null
  orderCode: string
  customerName: string
  customerPhoneNumber: string
  reason?: string
  returnReason?: string
  notice: string
  createdAt: number
  updatedAt: number
  japanId?: string | null
}

export interface SimHandlingRequest {
  _id: string
  type: REQUEST_TYPE.SIM_HANDLING
  step: STEP
  status: REQUEST_STATUS
  simNumber: string
  simId?: string
  action: 'CUT' | 'UNLOCKED' | 'REISSUE' | 'CANCELLED'
  customerName: string
  customerPhoneNumber: string
  notice: string
  createdAt: number
  updatedAt: number
}

export type Request = SimReturningRequest | SimHandlingRequest
