import { Chip } from '@mui/material'
import { type TFunction } from 'i18next'
import { SIM_STATUS, type SIMStatus } from '@/types/sim'

type StatusMapping = {
  labelKey: string
  color: string
  textColor?: string
  bgColor?: string
}

export const SIM_STATUS_LABEL_MAPPING: Record<SIM_STATUS, StatusMapping> = {
  [SIM_STATUS.IN_STOCK]: {
    labelKey: 'warehouse.simStatus.tabs.inStock',
    color: '#7c3aed',
    bgColor: '#f3e8ff',
  },
  [SIM_STATUS.NOT_ACTIVATED]: {
    labelKey: 'warehouse.simStatus.tabs.notActivated',
    color: '#f59e0b',
    bgColor: '#fef3c7',
  },
  [SIM_STATUS.ACTIVE]: {
    labelKey: 'warehouse.simStatus.tabs.active',
    color: '#10b981',
    bgColor: '#d1fae5',
  },
  [SIM_STATUS.REISSUE]: {
    labelKey: 'warehouse.simStatus.tabs.reissue',
    color: '#3b82f6',
    bgColor: '#dbeafe',
  },
  [SIM_STATUS.CANCELLED]: {
    labelKey: 'warehouse.simStatus.tabs.cancelled',
    color: '#ef4444',
    bgColor: '#fee2e2',
  },
  [SIM_STATUS.UNLOCKED]: {
    labelKey: 'warehouse.simStatus.tabs.unlocked',
    color: '#8b5cf6',
    bgColor: '#ede9fe',
  },
  [SIM_STATUS.CUT]: {
    labelKey: 'warehouse.simStatus.tabs.cut',
    color: '#6b7280',
    bgColor: '#f3f4f6',
    textColor: '#111827',
  },
  [SIM_STATUS.RETURNED]: {
    labelKey: 'warehouse.simStatus.tabs.returned',
    color: '#ec4899',
    bgColor: '#fce7f3',
  },
}

export const generateSimStatus = (
  status?: string,
  t?: TFunction
) => {
  if (!status) {
    return (
      <Chip
        label={t ? t('common.notAvailable', { defaultValue: '---' }) : '---'}
        size="small"
        sx={{ minWidth: 120, justifyContent: 'center' }}
      />
    )
  }

  const normalizedStatus = status as SIMStatus
  const mapping = SIM_STATUS_LABEL_MAPPING[normalizedStatus]

  const label = mapping
    ? t?.(mapping.labelKey, { defaultValue: normalizedStatus }) ?? normalizedStatus
    : status

  return (
    <Chip
      label={label}
      size="small"
      sx={{
        minWidth: 120,
        justifyContent: 'center',
        color: mapping?.textColor ?? '#fff',
        bgcolor: mapping?.color ?? 'grey.500',
        fontWeight: 600,
      }}
    />
  )
}
