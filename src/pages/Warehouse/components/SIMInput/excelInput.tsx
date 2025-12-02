import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Button,
  Paper,
  Typography,
  Alert,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { type GridColDef } from '@mui/x-data-grid'
import { Upload, Package, Download } from 'lucide-react'
import * as XLSX from 'xlsx'
import { NETWORK_VENDORS } from '@/store/feDatabase'
import { SIMRowData, SIM_STATUS } from '@/types/sim'
import { createSims } from '@/api/sim'
import MuiDataGrid from '@/components/MuiDataGrid'
import { SIM_STATUS_LABEL_MAPPING, generateSimStatus } from '@/components/SimStatusChip'

interface ExcelInputProps {
  onSuccess?: () => void
}

const ExcelInput: React.FC<ExcelInputProps> = ({ onSuccess }) => {
  const { t } = useTranslation()
  const [parsedData, setParsedData] = useState<SIMRowData[]>([])
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [dialogError, setDialogError] = useState<string>('') 

  const SIM_DATA_SHEET_NAME = 'Sim Data'
  const STATUS_SHEET_NAME = 'Status'
  const statusValues = Object.values(SIM_STATUS)

  const translate = (key: string, fallback: string) =>
    t(key, { defaultValue: fallback })
  const translateError = (
    key: string,
    fallback: string,
    options: Record<string, any> = {}
  ) => t(key, { defaultValue: fallback, ...options })

  const requiredHeaders = [
    translate('warehouse.simInput.excel.headers.importDate', 'Ngày nhập hàng'),
    translate('warehouse.simInput.excel.headers.vendor', 'Nhà cung cấp'),
    translate('warehouse.simInput.excel.headers.networkVendor', 'Nhà mạng'),
    translate('warehouse.simInput.excel.headers.productType', 'Loại sản phẩm'),
    translate('warehouse.simInput.excel.headers.option', 'Option'),
    translate('warehouse.simInput.excel.headers.status', 'Tình trạng'),
    translate('warehouse.simInput.excel.headers.phoneNumber', 'SĐT'),
    translate('warehouse.simInput.excel.headers.iccid', 'ICCID'),
    translate('warehouse.simInput.excel.headers.imei', 'IMEI'),
    translate('warehouse.simInput.excel.headers.activeDate', 'Ngày kích hoạt'),
    translate('warehouse.simInput.excel.headers.contractTerm', 'Hạn hợp đồng'),
    translate('warehouse.simInput.excel.headers.monthlyPrice', 'Giá cước tháng'),
    translate('warehouse.simInput.excel.headers.saihakkoFee', 'Phí SAIHAKKO'),
    translate('warehouse.simInput.excel.headers.cancelFee', 'Phí huỷ'),
    translate('warehouse.simInput.excel.headers.contractCancelationTerm', 'Hạn báo huỷ HĐ'),
    translate('warehouse.simInput.excel.headers.smartpitCode', 'Mã Smartpit'),
    translate('warehouse.simInput.excel.headers.notice', 'Lưu ý khác'),
  ]
  const headerLabels = {
    importDate: requiredHeaders[0],
    vendor: requiredHeaders[1],
    networkVendor: requiredHeaders[2],
    productType: requiredHeaders[3],
    option: requiredHeaders[4],
    status: requiredHeaders[5],
    phoneNumber: requiredHeaders[6],
    iccid: requiredHeaders[7],
    imei: requiredHeaders[8],
    activeDate: requiredHeaders[9],
    contractTerm: requiredHeaders[10],
    monthlyPrice: requiredHeaders[11],
    saihakkoFee: requiredHeaders[12],
    cancelFee: requiredHeaders[13],
    contractCancelationTerm: requiredHeaders[14],
    smartpitCode: requiredHeaders[15],
    notice: requiredHeaders[16],
  }

  // const getColumnLetter = (index: number) => {
  //   let letter = ''
  //   let col = index + 1
  //   while (col > 0) {
  //     const remainder = (col - 1) % 26
  //     letter = String.fromCharCode(65 + remainder) + letter
  //     col = Math.floor((col - 1) / 26)
  //   }
  //   return letter
  // }

  // Convert Excel serial number to date string (YYYY-MM-DD)
  const excelDateToString = (serial: any): string => {
    if (!serial) return ''

    // If it's already a string, return it
    if (typeof serial === 'string') return serial

    // If it's a number (Excel serial date)
    if (typeof serial === 'number') {
      // Excel's epoch is 1900-01-01, but it incorrectly treats 1900 as a leap year
      // So we need to adjust for dates after Feb 28, 1900
      const excelEpoch = new Date(1900, 0, 1)
      const days = serial > 59 ? serial - 1 : serial
      const date = new Date(excelEpoch.getTime() + (days - 1) * 24 * 60 * 60 * 1000)

      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')

      return `${year}-${month}-${day}`
    }

    return ''
  }

  const validateDate = (value: any): boolean => {
    if (!value) return true // Empty dates are allowed
    const date = new Date(value)
    return !isNaN(date.getTime())
  }

  const validateNumber = (value: any): boolean => {
    if (value === '' || value === null || value === undefined) return true
    return !isNaN(Number(value))
  }

  const handleDownloadTemplate = () => {
    const wb = XLSX.utils.book_new()
    const wsData = [requiredHeaders]
    const ws = XLSX.utils.aoa_to_sheet(wsData)
    ws['!cols'] = requiredHeaders.map(() => ({ wch: 18 }))

    // const statusHeaderIndex = requiredHeaders.indexOf(headerLabels.status)
    // const statusColumnLetter =
    //   statusHeaderIndex >= 0 ? getColumnLetter(statusHeaderIndex) : 'F'
    const statusList = statusValues.map((status) => [
      status,
      translate(SIM_STATUS_LABEL_MAPPING[status].labelKey, status),
    ])

    XLSX.utils.book_append_sheet(wb, ws, SIM_DATA_SHEET_NAME)

    const statusSheet = XLSX.utils.aoa_to_sheet([
      [
        t('warehouse.simInput.excel.statusSheet.headerStatus', 'Sim Status'),
        t('warehouse.simInput.excel.statusSheet.headerMeaning', 'Ý nghĩa'),
      ],
      ...statusList,
    ])
    XLSX.utils.book_append_sheet(wb, statusSheet, STATUS_SHEET_NAME)

    // const validationRange = `${statusColumnLetter}2:${statusColumnLetter}1048576`
    const validationRange = `A2:A`
    const formulaRange = `${STATUS_SHEET_NAME}!$A$2:$A$${statusList.length + 1}`
    // @ts-ignore - sheetjs data validation typing
    ws['!dataValidation'] = [
      {
        type: 'list',
        allowBlank: false,
        sqref: validationRange,
        formulas: [`=${formulaRange}`],
      },
    ]

    XLSX.writeFile(wb, 'SIM_Template.xlsx')
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setError('')
    setSuccess('')
    setParsedData([])

    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = XLSX.read(data, { type: 'binary' })
        const sheetName =
          workbook.SheetNames.find(
            (name) => name.toLowerCase() === SIM_DATA_SHEET_NAME.toLowerCase()
          ) || SIM_DATA_SHEET_NAME
        const worksheet = workbook.Sheets[sheetName]

        if (!worksheet) {
          setDialogError(
            translateError(
              'warehouse.simInput.excel.errors.sheetMissing',
              `Không tìm thấy sheet ${SIM_DATA_SHEET_NAME}`,
              { sheet: SIM_DATA_SHEET_NAME }
            )
          )
          return
        }

        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

        if (jsonData.length === 0) {
          setError(
            translateError(
              'warehouse.simInput.excel.errors.emptyFile',
              'File không có dữ liệu'
            )
          )
          return
        }

        const headers = (jsonData[0] as string[]).map((header) => header?.trim())
        const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h))

        if (missingHeaders.length > 0) {
          setError(
            `${translate(
              'warehouse.simInput.excel.errors.missingColumns',
              'Thiếu các cột'
            )}: ${missingHeaders.join(', ')}`
          )
          return
        }

        const headerMap: { [key: string]: number } = {}
        headers.forEach((header, index) => {
          headerMap[header] = index
        })

        const statusHeader = headerLabels.status

        const rows: SIMRowData[] = []
        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i]
          if (!row || row.length === 0) continue

          const importDate = row[headerMap[headerLabels.importDate]]
          const activeDate = row[headerMap[headerLabels.activeDate]]
          const contractTerm = row[headerMap[headerLabels.contractTerm]]
          const contractCancelationTerm = row[headerMap[headerLabels.contractCancelationTerm]]
          const monthlyPrice = row[headerMap[headerLabels.monthlyPrice]]
          const saihakkoFee = row[headerMap[headerLabels.saihakkoFee]]
          const cancelFee = row[headerMap[headerLabels.cancelFee]]
          const statusValueRaw = row[headerMap[statusHeader]]

          if (!validateDate(importDate)) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidImportDate',
                `Dòng ${i + 1}: Ngày nhập hàng không hợp lệ`,
                { row: i + 1 }
              )
            )
            return
          }
          if (!validateDate(activeDate)) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidActiveDate',
                `Dòng ${i + 1}: Ngày kích hoạt không hợp lệ`,
                { row: i + 1 }
              )
            )
            return
          }
          if (!validateDate(contractTerm)) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidContractTerm',
                `Dòng ${i + 1}: Hạn hợp đồng không hợp lệ`,
                { row: i + 1 }
              )
            )
            return
          }
          if (!validateDate(contractCancelationTerm)) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidContractCancel',
                `Dòng ${i + 1}: Hạn báo huỷ HĐ không hợp lệ`,
                { row: i + 1 }
              )
            )
            return
          }

          if (!validateNumber(monthlyPrice)) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidMonthlyPrice',
                `Dòng ${i + 1}: Giá cước tháng phải là số`,
                { row: i + 1 }
              )
            )
            return
          }
          if (!validateNumber(saihakkoFee)) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidSaihakko',
                `Dòng ${i + 1}: Phí SAIHAKKO phải là số`,
                { row: i + 1 }
              )
            )
            return
          }
          if (!validateNumber(cancelFee)) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidCancelFee',
                `Dòng ${i + 1}: Phí huỷ phải là số`,
                { row: i + 1 }
              )
            )
            return
          }

          const statusValue = typeof statusValueRaw === 'string'
            ? statusValueRaw.trim().toUpperCase()
            : String(statusValueRaw ?? '').trim().toUpperCase()

          if (!statusValue) {
            setError(
              translateError(
                'warehouse.simInput.excel.errors.statusRequired',
                `Dòng ${i + 1}: Trạng thái là bắt buộc`,
                { row: i + 1 }
              )
            )
            return
          }

          if (!statusValues.includes(statusValue as SIM_STATUS)) {
            console.log('statusValue', statusValue)
            setError(
              translateError(
                'warehouse.simInput.excel.errors.invalidStatus',
                `Dòng ${i + 1}: Trạng thái ${statusValue} không hợp lệ`,
                { row: i + 1, status: statusValue }
              )
            )
            return
          }

          const networkVendor = row[headerMap[headerLabels.networkVendor]]

          rows.push({
            id: i,
            importDate: excelDateToString(importDate),
            vendor: row[headerMap[headerLabels.vendor]] || '',
            networkVendor: networkVendor || '',
            productType: row[headerMap[headerLabels.productType]] || '',
            option: row[headerMap[headerLabels.option]] || '',
            status: statusValue as SIM_STATUS,
            phoneNumber: String(row[headerMap[headerLabels.phoneNumber]]) || '',
            iccid: String(row[headerMap[headerLabels.iccid]]) || '',
            imei: String(row[headerMap[headerLabels.imei]]) || '',
            activeDate: excelDateToString(activeDate),
            contractTerm: excelDateToString(contractTerm),
            monthlyPrice: Number(monthlyPrice) || 0,
            saihakkoFee: Number(saihakkoFee) || 0,
            cancelFee: Number(cancelFee) || 0,
            contractCancelationTerm: excelDateToString(contractCancelationTerm),
            smartpitCode: row[headerMap[headerLabels.smartpitCode]] || '',
            notice: row[headerMap[headerLabels.notice]] || '',
          })
        }

        setParsedData(rows)
        setSuccess(
          translate(
            'warehouse.simInput.excel.validationSuccess',
            'Kiểm tra file thành công'
          )
        )
      } catch (err) {
        setError(
          `${translate(
            'warehouse.simInput.excel.errors.readFile',
            'Lỗi đọc file'
          )}: ${err}`
        )
      }
    }

    reader.readAsBinaryString(file)
  }

  const handleSubmitList = async () => {
    try {
      setError('')
      setSuccess('')

      // Map networkVendor to _id if exists and remove the 'id' field
      const dataToSubmit = parsedData.map((row) => {
        const networkVendorData = NETWORK_VENDORS.find(
          (vendor) => vendor.label.toLowerCase() === row.networkVendor.toLowerCase()
        )

        // Remove 'id' field and return clean data
        const { id, ...simData } = row
        return {
          ...simData,
          networkVendor: networkVendorData?._id || row.networkVendor,
          status: row.status,
        }
      })

      // Call API
      const result = await createSims(dataToSubmit)

      setSuccess(`Thành công! Đã thêm ${result.createdCount} SIM vào kho.`)
      setParsedData([]) // Clear the data grid after successful submission

      // Trigger refresh of today's inputted SIMs
      onSuccess?.()
    } catch (err) {
      setError(`Lỗi khi thêm SIM: ${err}`)
    }
  }

  const columns: GridColDef[] = [
    { field: 'importDate', headerName: t('warehouse.simInput.excel.headers.importDate'), width: 130 },
    { field: 'vendor', headerName: t('warehouse.simInput.excel.headers.vendor'), width: 150 },
    { field: 'networkVendor', headerName: t('warehouse.simInput.excel.headers.networkVendor'), width: 130 },
    { field: 'productType', headerName: t('warehouse.simInput.excel.headers.productType'), width: 150 },
    { field: 'option', headerName: t('warehouse.simInput.excel.headers.option'), width: 120 },
    {
      field: 'status',
      headerName: translate('warehouse.simInput.fields.status', 'Tình trạng'),
      width: 160,
      renderCell: ({ value }) => generateSimStatus(value, t),
      sortable: false,
    },
    { field: 'phoneNumber', headerName: t('warehouse.simInput.excel.headers.phoneNumber'), width: 130 },
    { field: 'iccid', headerName: t('warehouse.simInput.excel.headers.iccid'), width: 180 },
    { field: 'imei', headerName: t('warehouse.simInput.excel.headers.imei'), width: 160 },
    { field: 'activeDate', headerName: t('warehouse.simInput.excel.headers.activeDate'), width: 130 },
    { field: 'contractTerm', headerName: t('warehouse.simInput.excel.headers.contractTerm'), width: 130 },
    { field: 'monthlyPrice', headerName: t('warehouse.simInput.excel.headers.monthlyPrice'), width: 130, type: 'number' },
    { field: 'saihakkoFee', headerName: t('warehouse.simInput.excel.headers.saihakkoFee'), width: 150, type: 'number' },
    { field: 'cancelFee', headerName: t('warehouse.simInput.excel.headers.cancelFee'), width: 120, type: 'number' },
    { field: 'contractCancelationTerm', headerName: t('warehouse.simInput.excel.headers.contractCancelationTerm'), width: 150 },
    { field: 'smartpitCode', headerName: t('warehouse.simInput.excel.headers.smartpitCode'), width: 150 },
    { field: 'notice', headerName: t('warehouse.simInput.excel.headers.notice'), width: 200 },
  ]

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: '#374151' }}>
          {t('warehouse.simInput.excelInput')}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<Download size={16} />}
          onClick={handleDownloadTemplate}
          sx={{
            borderColor: '#7c3aed',
            color: '#7c3aed',
            textTransform: 'none',
            '&:hover': {
              borderColor: '#6d28d9',
              bgcolor: 'rgba(124, 58, 237, 0.04)',
            },
          }}
        >
          {t('warehouse.simInput.excel.downloadTemplate')}
        </Button>
      </Box>

      {/* Upload Zone */}
      <Box
        sx={{
          border: '2px dashed #d1d5db',
          borderRadius: 2,
          p: 4,
          textAlign: 'center',
          bgcolor: '#f9fafb',
          mb: 3,
        }}
      >
        <Package className="mx-auto mb-3" size={48} color="#7c3aed" />
        <Typography variant="h6" sx={{ mb: 1, color: '#7c3aed', fontWeight: 600 }}>
          {t('warehouse.simInput.excel.uploadZone')}
        </Typography>
        <Typography variant="body2" sx={{ mb: 2, color: '#6b7280' }}>
          {t('warehouse.simInput.excel.supportedFormats')}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mb: 2,
            color: '#6b7280',
            fontSize: '0.75rem',
            px: 2,
          }}
        >
          {t('warehouse.simInput.excel.formatDescription')}
        </Typography>
        <Button
          component="label"
          variant="contained"
          startIcon={<Upload size={20} />}
          sx={{
            bgcolor: '#7c3aed',
            '&:hover': { bgcolor: '#6d28d9' },
            textTransform: 'none',
          }}
        >
          Chọn file
          <input
            type="file"
            hidden
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
          />
        </Button>
      </Box>

      {/* Error/Success Messages */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {/* Data Grid */}
      {parsedData.length > 0 && (
        <Stack spacing={2}>
          <MuiDataGrid
            rows={parsedData}
            columns={columns}
            height={400}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 25, 50]}
            checkboxSelection={false}
          />

          <Box>
            <Button
              variant="contained"
              onClick={handleSubmitList}
              sx={{
                bgcolor: '#7c3aed',
                '&:hover': { bgcolor: '#6d28d9' },
                textTransform: 'none',
                px: 4,
                py: 1,
              }}
            >
              {t('warehouse.simInput.buttons.addSimList')}
            </Button>
          </Box>
        </Stack>
      )}
      <Dialog open={Boolean(dialogError)} onClose={() => setDialogError('')}>
        <DialogTitle>
          {translate('warehouse.simInput.excel.errors.title', 'Lỗi nhập file')}
        </DialogTitle>
        <DialogContent>
          <Typography>{dialogError}</Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setDialogError('')}>
            {t('common.close', 'Đóng')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  )
}

export default ExcelInput
