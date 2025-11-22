import { useMemo, useState } from 'react'
import { Box, Paper, Typography } from '@mui/material'
import { type GridColDef } from '@mui/x-data-grid'
import { useTranslation } from 'react-i18next'
import { useRequestsQuery } from '@/api/requests/queries'
import { REQUEST_TYPE, REQUEST_WORKFLOW, type SimReturningRequest } from '@/types/request'
import MuiDataGrid from '@/components/MuiDataGrid'

const PAGE_SIZE = 20

const formatDate = (timestamp?: number) => {
  if (!timestamp) return '--'
  return new Date(timestamp).toLocaleString('vi-VN')
}

const SIMReturn = () => {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)

  const params = useMemo(
    () => ({
      type: REQUEST_TYPE.RETURN,
      step: REQUEST_WORKFLOW.JAPAN_CREATED,
      page: page + 1,
      limit: PAGE_SIZE,
    }),
    [page]
  )

  const { data, isLoading, isFetching } = useRequestsQuery(params)
  const rows = (data?.result ?? []) as SimReturningRequest[]
  const rowCount = data?.total ?? 0

  const reasonLabelMap = useMemo(
    () => ({
      notUse: t("sim.returning.reasons.notUse"),
      faulty: t("sim.returning.reasons.faulty"),
      changePlan: t("sim.returning.reasons.changePlan"),
      customerRequest: t("sim.returning.reasons.customerRequest"),
    }),
    [t]
  );

  const columns = useMemo<GridColDef<SimReturningRequest>[]>(
    () => [
      { field: 'orderCode', headerName: 'Mã đơn', flex: 1, minWidth: 140 },
      { field: 'customerName', headerName: 'Khách hàng', flex: 1.2, minWidth: 160 },
      { field: 'customerPhoneNumber', headerName: 'SĐT', flex: 1, minWidth: 140 },
      {
        field: 'returnReason',
        headerName: 'Lý do',
        flex: 1.2,
        minWidth: 180,
        valueFormatter: (value: string | number | boolean | undefined) => {
          if (!value) return "---";
          const key = String(value) as keyof typeof reasonLabelMap;
          return reasonLabelMap[key] || "---";
        },
      },
      {
        field: 'notice',
        headerName: 'Ghi chú',
        flex: 1.5,
        minWidth: 200,
      },
      {
        field: 'status',
        headerName: 'Trạng thái',
        flex: 0.8,
        minWidth: 140,
      },
      {
        field: 'createdAt',
        headerName: 'Ngày tạo',
        flex: 1,
        minWidth: 160,
        valueFormatter: value => value ? formatDate(value) : "--/--/----"
      },
    ],
    [reasonLabelMap]
  )

  return (
    <Box>
      <Typography
        variant="h5"
        sx={{
          mb: 3,
          fontWeight: 700,
          color: '#111827',
        }}
      >
        {t('warehouse.tabs.simReturn')}
      </Typography>

      <Paper
        elevation={0}
        sx={{
          p: 2,
          borderRadius: 2,
          border: '1px solid #e5e7eb',
        }}
      >
        <MuiDataGrid
          rows={rows}
          columns={columns}
          autoHeight
          getRowId={(row) => row._id}
          rowCount={rowCount}
          loading={isLoading || isFetching}
          paginationMode="server"
          paginationModel={{ page, pageSize: PAGE_SIZE }}
          onPaginationModelChange={(model) => {
            if (model.page !== page) {
              setPage(model.page)
            }
          }}
          pageSizeOptions={[PAGE_SIZE]}
          sx={{
            border: 'none',
            '& .MuiDataGrid-row:hover': {
              bgcolor: '#f3f4f6',
            },
          }}
        />
      </Paper>
    </Box>
  )
}

export default SIMReturn
