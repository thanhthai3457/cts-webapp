import React, { useState, useEffect } from 'react'
import { Paper, Typography } from '@mui/material'
import { type GridColDef } from '@mui/x-data-grid'
import { useTranslation } from 'react-i18next'
import { SIM } from '@/types/sim'
import { getTodayInputedSims } from '@/api/sim'
import MuiDataGrid from '@/components/MuiDataGrid'
import { generateSimStatus } from '@/components/SimStatusChip'

interface TodayInputedSimsProps {
  refreshTrigger?: number
}

const TodayInputedSims: React.FC<TodayInputedSimsProps> = ({ refreshTrigger }) => {
  const { t } = useTranslation()
  const [sims, setSims] = useState<SIM[]>([])
  const [loading, setLoading] = useState(false)
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 20,
  })
  const [rowCount, setRowCount] = useState(0)

  useEffect(() => {
    fetchTodaySims()
  }, [paginationModel.page, paginationModel.pageSize, refreshTrigger])

  const fetchTodaySims = async () => {
    try {
      setLoading(true)
      const result = await getTodayInputedSims({
        page: paginationModel.page + 1, // API uses 1-based indexing
        limit: paginationModel.pageSize,
      })
      setSims(result.data)
      setRowCount(result.pagination.total)
    } catch (error) {
      console.error('Error fetching today inputted SIMs:', error)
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
      field: 'ICCID',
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
    <Paper elevation={0} sx={{ p: 3, borderRadius: 2 }}>
      <Typography
        variant="h6"
        sx={{
          mb: 2,
          fontWeight: 600,
          color: '#374151',
        }}
      >
        {t('warehouse.simInput.todayInputed.title')}
      </Typography>

      <MuiDataGrid
        rows={sims}
        columns={columns}
        height={500}
        getRowId={(row) => row._id}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[20, 50, 100]}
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

export default TodayInputedSims
