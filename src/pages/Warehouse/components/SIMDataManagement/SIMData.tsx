import React, { useState, useEffect } from 'react'
import { Paper } from '@mui/material'
import { type GridColDef } from '@mui/x-data-grid'
import { useTranslation } from 'react-i18next'
import { SIM, SIMStatus } from '@/types/sim'
import { getSims } from '@/api/sim'
import MuiDataGrid from '@/components/MuiDataGrid'
import { generateSimStatus } from '@/components/SimStatusChip'
import { useSimFiltersStore } from '@/store/useSimFiltersStore'

interface SIMDataProps {
  status?: SIMStatus
}

const SIMData: React.FC<SIMDataProps> = ({ status }) => {
  const { t } = useTranslation()
  const [sims, setSims] = useState<SIM[]>([])
  const [loading, setLoading] = useState(false)
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  })
  const [rowCount, setRowCount] = useState(0)
  const { simFilters, filtersVersion } = useSimFiltersStore()

  useEffect(() => {
    fetchSims()
  }, [status, paginationModel.page, paginationModel.pageSize, filtersVersion])

  useEffect(() => {
    if (filtersVersion === 0) return
    setPaginationModel((prev) => ({ ...prev, page: 0 }))
  }, [filtersVersion])

  const fetchSims = async () => {
    try {
      setLoading(true)
      const filterParams = Object.entries(simFilters).reduce<Record<string, unknown>>((acc, [key, value]) => {
        if (value === undefined || value === null || value === '') return acc
        const isTypeField = key.endsWith('Type')
        if (isTypeField && value === 'equal') return acc

        if (isTypeField) {
          const targetField = key.replace('Type', '')
          const targetValue = (simFilters as unknown as Record<string, unknown>)[targetField]
          if (!targetValue) return acc
        }

        acc[key] = value
        return acc
      }, {})
      const result = await getSims({
        status,
        page: paginationModel.page + 1, // API uses 1-based indexing
        limit: paginationModel.pageSize,
        ...filterParams,
      })
      setSims(result.data)
      setRowCount(result.pagination.total)
    } catch (error) {
      console.error('Error fetching SIMs:', error)
      setSims([])
      setRowCount(0)
    } finally {
      setLoading(false)
    }
  }

  const columns: GridColDef[] = [
    {
      field: 'phoneNumber',
      headerName: t('warehouse.simInput.fields.phoneNumber'),
      width: 130,
    },
    {
      field: 'iccid',
      headerName: t('warehouse.simInput.fields.iccid'),
      width: 180,
    },
    {
      field: 'imei',
      headerName: t('warehouse.simInput.fields.imei'),
      width: 160,
    },
    {
      field: 'networkVendor',
      headerName: t('warehouse.simInput.fields.networkVendor'),
      width: 130,
    },
    {
      field: 'vendor',
      headerName: t('warehouse.simInput.fields.vendor'),
      width: 150,
    },
    {
      field: 'productType',
      headerName: t('warehouse.simInput.fields.productType'),
      width: 150,
    },
    {
      field: 'status',
      headerName: t('warehouse.simInput.fields.status', { defaultValue: 'Tình trạng' }),
      width: 160,
      renderCell: ({ value }) => generateSimStatus(value, t),
      sortable: false,
    },
    {
      field: 'activeDate',
      headerName: t('warehouse.simInput.fields.activeDate'),
      width: 130,
    },
    {
      field: 'contractTerm',
      headerName: t('warehouse.simInput.fields.contractTerm'),
      width: 130,
    },
    {
      field: 'monthlyPrice',
      headerName: t('warehouse.simInput.fields.monthlyPrice'),
      width: 120,
      type: 'number',
    },
    {
      field: 'smartpitCode',
      headerName: t('warehouse.simInput.fields.smartpitCode'),
      width: 150,
    },
  ]

  return (
    <Paper elevation={0} sx={{ borderRadius: 2 }}>
      <MuiDataGrid
        rows={sims}
        columns={columns}
        height={600}
        getRowId={(row) => row._id}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[10, 20, 50, 100]}
        rowCount={rowCount}
        paginationMode="server"
        loading={loading}
        sx={{
          border: 'none',
          '& .MuiDataGrid-cell:focus': {
            outline: 'none',
          },
          '& .MuiDataGrid-row:hover': {
            bgcolor: '#f9fafb',
          },
        }}
      />
    </Paper>
  )
}

export default SIMData
