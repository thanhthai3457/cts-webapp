export interface SIMData {
  importDate: string
  vendor: string
  networkVendor: string
  productType: string
  option: string
  status: SIMStatus | string
  phoneNumber: string
  iccid: string
  imei: string
  activeDate: string
  contractTerm: string
  monthlyPrice: number
  saihakkoFee: number
  cancelFee: number
  contractCancelationTerm: string
  smartpitCode: string
  notice?: string
}

// For Excel import - includes 'id' field for DataGrid
export interface SIMRowData extends SIMData {
  id: number
}

// For manual input form - includes temporary string values for number fields
export interface SIMFormData {
  importDate: string
  vendor: string
  networkVendor: string
  productType: string
  option: string
  status: SIMStatus | string
  phoneNumber: string
  iccid: string
  imei: string
  activeDate: string
  contractTerm: string
  monthlyPrice: number | string
  saihakkoFee: number | string
  cancelFee: number | string
  contractCancelationTerm: string
  smartpitCode: string
  notice: string
}

// SIM entity from database
export interface SIM extends SIMData {
  _id: string
  status: SIMStatus
  createdAt: string
  updatedAt: string
}

// SIM Status enum
export enum SIM_STATUS {
  IN_STOCK = 'IN_STOCK',          // Tồn kho
  NOT_ACTIVATED = 'NOT_ACTIVATED', // Chưa kích hoạt
  ACTIVE = 'ACTIVE',              // Hoạt động
  REISSUE = 'REISSUE',            // Làm lại sim
  CANCELLED = 'CANCELLED',        // Huỷ SIM
  UNLOCKED = 'UNLOCKED',          // Mở SIM
  CUT = 'CUT',                    // Cắt SIM
  RETURNED = 'RETURNED',          // SIM bị trả
}

export type SIMStatus = SIM_STATUS

export interface SIMStats {
  IN_STOCK: number
  NOT_ACTIVATED: number
  ACTIVE: number
  REISSUE: number
  CANCELLED: number
  UNLOCKED: number
  CUT: number
  RETURNED: number
}

export type SimFilterMatchType = 'equal' | 'like'

export interface ISimFilters {
  activeStartDate: string
  activeEndDate: string
  contractStartDate: string
  contractEndDate: string
  phoneNumber: string
  phoneNumberType: SimFilterMatchType
  iccid: string
  iccidType: SimFilterMatchType
  imei: string
  imeiType: SimFilterMatchType
  smartpitCode: string
  smartpitCodeType: SimFilterMatchType
  vendor: string
  vendorType: SimFilterMatchType
  productType: string
  productTypeType: SimFilterMatchType
  option: string
  optionType: SimFilterMatchType
  networkVendor: string
}

export interface GetSIMsParams extends Partial<ISimFilters> {
  status?: SIMStatus
  page?: number
  limit?: number
}

export interface GetSIMsResponse {
  data: SIM[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
  stats?: SIMStats
}
