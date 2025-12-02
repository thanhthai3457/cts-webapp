import { create } from 'zustand'
import { ISimFilters } from '@/types/sim'

export const defaultSimFilters: ISimFilters = {
  activeStartDate: '',
  activeEndDate: '',
  contractStartDate: '',
  contractEndDate: '',
  phoneNumber: '',
  phoneNumberType: 'equal',
  iccid: '',
  iccidType: 'equal',
  imei: '',
  imeiType: 'equal',
  smartpitCode: '',
  smartpitCodeType: 'equal',
  vendor: '',
  vendorType: 'equal',
  productType: '',
  productTypeType: 'equal',
  option: '',
  optionType: 'equal',
  networkVendor: '',
}

interface SimFiltersState {
  simFilters: ISimFilters
  filtersVersion: number
  applyFilters: (filters: ISimFilters) => void
  resetFilters: () => void
}

export const useSimFiltersStore = create<SimFiltersState>((set) => ({
  simFilters: defaultSimFilters,
  filtersVersion: 0,
  applyFilters: (filters) =>
    set((state) => ({
      simFilters: filters,
      filtersVersion: state.filtersVersion + 1,
    })),
  resetFilters: () =>
    set((state) => ({
      simFilters: defaultSimFilters,
      filtersVersion: state.filtersVersion + 1,
    })),
}))
