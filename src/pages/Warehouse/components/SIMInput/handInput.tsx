import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  Alert,
  Snackbar,
} from '@mui/material'
import { NETWORK_VENDORS } from '@/store/feDatabase'
import { SIMFormData, SIM_STATUS } from '@/types/sim'
import { SIM_STATUS_LABEL_MAPPING } from '@/components/SimStatusChip'
import { createSims } from '@/api/sim'

interface HandInputProps {
  onSuccess?: () => void
}

const HandInput: React.FC<HandInputProps> = ({ onSuccess }) => {
  const { t } = useTranslation()

  const [notification, setNotification] = useState({
    open: false,
    severity: 'success' as 'success' | 'error',
    message: '',
  })

  const [formData, setFormData] = useState<SIMFormData>({
    importDate: '',
    vendor: '',
    networkVendor: '',
    productType: '',
    option: '',
    status: SIM_STATUS.IN_STOCK,
    phoneNumber: '',
    ICCID: '',
    imei: '',
    activeDate: '',
    contractTerm: '',
    monthlyPrice: '',
    saihakkoFee: '',
    cancelFee: '',
    contractCancelationTerm: '',
    smartpitCode: '',
    notice: '',
  })

  const handleChange = (field: keyof SIMFormData) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      // Map networkVendor to _id if it exists in NETWORK_VENDORS
      const networkVendorData = NETWORK_VENDORS.find(
        (vendor) => vendor.label === formData.networkVendor
      )

      const dataToSubmit = {
        ...formData,
        networkVendor: networkVendorData?._id || formData.networkVendor,
        monthlyPrice: Number(formData.monthlyPrice) || 0,
        saihakkoFee: Number(formData.saihakkoFee) || 0,
        cancelFee: Number(formData.cancelFee) || 0,
        status: formData.status,
      }

      console.log('SIM Data to submit:', dataToSubmit)

      // Call API
      const result = await createSims([dataToSubmit])

      setNotification({
        open: true,
        severity: 'success',
        message: `Thành công! Đã thêm ${result.createdCount} SIM vào kho.`,
      })

      // Reset form
      setFormData({
        importDate: '',
        vendor: '',
        networkVendor: '',
        productType: '',
        option: '',
        status: SIM_STATUS.IN_STOCK,
        phoneNumber: '',
        ICCID: '',
        imei: '',
        activeDate: '',
        contractTerm: '',
        monthlyPrice: '',
        saihakkoFee: '',
        cancelFee: '',
        contractCancelationTerm: '',
        smartpitCode: '',
        notice: '',
      })

      // Trigger refresh of today's inputted SIMs
      onSuccess?.()
    } catch (error) {
      setNotification({
        open: true,
        severity: 'error',
        message: `Lỗi khi thêm SIM: ${error}`,
      })
    }
  }

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false })
  }

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#374151' }}>
        {t('warehouse.simInput.manualInput')}
      </Typography>

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          {/* Import Date */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              type="date"
              label={t('warehouse.simInput.fields.importDate')}
              value={formData.importDate}
              onChange={handleChange('importDate')}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          {/* Vendor */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              label={t('warehouse.simInput.fields.vendor')}
              value={formData.vendor}
              onChange={handleChange('vendor')}
              size="small"
            />
          </Grid>

          {/* Network Vendor */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('warehouse.simInput.fields.networkVendor')}</InputLabel>
              <Select
                value={formData.networkVendor}
                onChange={handleChange('networkVendor')}
                label={t('warehouse.simInput.fields.networkVendor')}
              >
                {NETWORK_VENDORS.map((vendor) => (
                  <MenuItem key={vendor._id} value={vendor.label}>
                    {vendor.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Product Type */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              label={t('warehouse.simInput.fields.productType')}
              value={formData.productType}
              onChange={handleChange('productType')}
              size="small"
            />
          </Grid>

          {/* Option */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              label={t('warehouse.simInput.fields.option')}
              value={formData.option}
              onChange={handleChange('option')}
              size="small"
            />
          </Grid>

          {/* Status */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel>{t('warehouse.simInput.fields.status', { defaultValue: 'Tình trạng' })}</InputLabel>
              <Select
                value={formData.status}
                label={t('warehouse.simInput.fields.status', { defaultValue: 'Tình trạng' })}
                onChange={handleChange('status')}
              >
                {Object.values(SIM_STATUS).map((status) => {
                  const mapping = SIM_STATUS_LABEL_MAPPING[status]
                  return (
                    <MenuItem key={status} value={status}>
                      {t(mapping.labelKey)}
                    </MenuItem>
                  )
                })}
              </Select>
            </FormControl>
          </Grid>

          {/* Phone Number */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              label={t('warehouse.simInput.fields.phoneNumber')}
              value={formData.phoneNumber}
              onChange={handleChange('phoneNumber')}
              size="small"
            />
          </Grid>

          {/* ICCID */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              label={t('warehouse.simInput.fields.iccid')}
              value={formData.ICCID}
              onChange={handleChange('ICCID')}
              size="small"
            />
          </Grid>

          {/* IMEI */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              label={t('warehouse.simInput.fields.imei')}
              value={formData.imei}
              onChange={handleChange('imei')}
              size="small"
            />
          </Grid>

          {/* Active Date */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              type="date"
              label={t('warehouse.simInput.fields.activeDate')}
              value={formData.activeDate}
              onChange={handleChange('activeDate')}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          {/* Contract Term */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              type="date"
              label={t('warehouse.simInput.fields.contractTerm')}
              value={formData.contractTerm}
              onChange={handleChange('contractTerm')}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          {/* Monthly Price */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              type="number"
              label={t('warehouse.simInput.fields.monthlyPrice')}
              value={formData.monthlyPrice}
              onChange={handleChange('monthlyPrice')}
              size="small"
            />
          </Grid>

          {/* SAIHAKKO Fee */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              type="number"
              label={t('warehouse.simInput.fields.saihakkoFee')}
              value={formData.saihakkoFee}
              onChange={handleChange('saihakkoFee')}
              size="small"
            />
          </Grid>

          {/* Cancel Fee */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              type="number"
              label={t('warehouse.simInput.fields.cancelFee')}
              value={formData.cancelFee}
              onChange={handleChange('cancelFee')}
              size="small"
            />
          </Grid>

          {/* Contract Cancelation Term */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              type="date"
              label={t('warehouse.simInput.fields.contractCancelationTerm')}
              value={formData.contractCancelationTerm}
              onChange={handleChange('contractCancelationTerm')}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>

          {/* Smartpit Code */}
          <Grid size={{ xs: 12, md: 6, lg: 4 }}>
            <TextField
              fullWidth
              label={t('warehouse.simInput.fields.smartpitCode')}
              value={formData.smartpitCode}
              onChange={handleChange('smartpitCode')}
              size="small"
            />
          </Grid>

          {/* Notice */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label={t('warehouse.simInput.fields.notice')}
              value={formData.notice}
              onChange={handleChange('notice')}
              size="small"
            />
          </Grid>

          {/* Submit Button */}
          <Grid size={{ xs: 12 }}>
            <Button
              type="submit"
              variant="contained"
              sx={{
                bgcolor: '#7c3aed',
                '&:hover': { bgcolor: '#6d28d9' },
                textTransform: 'none',
                px: 4,
                py: 1,
              }}
            >
              {t('warehouse.simInput.buttons.addSim')}
            </Button>
          </Grid>
        </Grid>
      </Box>

      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={handleCloseNotification}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={handleCloseNotification}
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Paper>
  )
}

export default HandInput
