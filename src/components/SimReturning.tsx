import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Autocomplete,
  Button,
  CircularProgress,
  Grid,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { searchOrdersForRequest, type SearchOrderForRequest } from '../api/orders'
import { createReturnRequest } from '../api/requests'
import { Notification } from './feedback/Notification'
import { RequestCreator } from '@/types/request'

export type SimReturningFormValues = {
  orderCode: string
  customerName: string
  customerPhoneNumber: string
  reason: string
  notice: string
}

type SimReturningProps = {
  creator: RequestCreator
  onSuccess?: () => void
  isSubmitting?: boolean
}

const defaultValues: SimReturningFormValues = {
  orderCode: '',
  customerName: '',
  customerPhoneNumber: '',
  reason: '',
  notice: '',
}

const SimReturning = ({ creator, onSuccess, isSubmitting = false }: SimReturningProps) => {
  const { t } = useTranslation()
  const [orderOptions, setOrderOptions] = useState<SearchOrderForRequest[]>([])
  const [selectedOrder, setSelectedOrder] = useState<SearchOrderForRequest | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [notification, setNotification] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error'
  }>({
    open: false,
    message: '',
    severity: 'success',
  })
  const isSearchingRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const REASON_OPTIONS = [
    { value: 'notUse', label: t('sim.returning.reasons.notUse') },
    { value: 'faulty', label: t('sim.returning.reasons.faulty') },
    { value: 'changePlan', label: t('sim.returning.reasons.changePlan') },
    { value: 'customerRequest', label: t('sim.returning.reasons.customerRequest') },
  ]

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting: isFormSubmitting },
  } = useForm<SimReturningFormValues>({
    defaultValues,
  })

  const customerNameValue = watch('customerName')
  const customerPhoneValue = watch('customerPhoneNumber')
  const handleCloseNotification = () => {
    setNotification((prev) => ({ ...prev, open: false }))
  }

  const fetchOrderData = async (searchValue = "") => {
    try {
      const results = await searchOrdersForRequest(searchValue)
      setOrderOptions(results)
    } catch (error) {
      console.error('Error fetching initial orders:', error)
      setOrderOptions([])
    }
  }

  // Initial data fetch on mount
  useEffect(() => {
    fetchOrderData()
  }, [])

  const handleOrderSelect = useCallback(
    (order: SearchOrderForRequest | null) => {
      setSelectedOrder(order)
      if (order) {
        setValue('orderCode', order.orderCode)
        setValue('customerName', order.customerName)
        setValue('customerPhoneNumber', order.customerPhoneNumber)
      } else {
        setValue('orderCode', '')
        setValue('customerName', '')
        setValue('customerPhoneNumber', '')
      }
    },
    [setValue]
  )

  const handleFormSubmit = async (values: SimReturningFormValues) => {
    setIsCreating(true)
    try {
      await createReturnRequest({
        orderCode: values.orderCode,
        customerName: values.customerName,
        customerPhoneNumber: values.customerPhoneNumber,
        notice: values.notice,
        returnReason: values.reason,
        creator,
      })
      reset(defaultValues)
      setValue('reason', '', { shouldDirty: false, shouldValidate: false })
      setSelectedOrder(null)
      onSuccess?.()
      setNotification({
        open: true,
        message: t('sim.returning.messages.createSuccess', {
          defaultValue: 'Đã tạo báo trả SIM thành công',
        }),
        severity: 'success',
      })
    } catch (error) {
      console.error('Error creating return request:', error)
      setNotification({
        open: true,
        message: t('sim.returning.messages.createFailed', {
          defaultValue: 'Không thể tạo báo trả SIM, vui lòng thử lại.',
        }),
        severity: 'error',
      })
    } finally {
      setIsCreating(false)
    }
  }

  const onSearchOrder = async (searchValue: string) => {
    if (isSearchingRef.current) clearTimeout(isSearchingRef.current)
    isSearchingRef.current = setTimeout(() => {
      fetchOrderData(searchValue)
    }, 300)
  }

  const isButtonDisabled = isSubmitting || isFormSubmitting || isCreating

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="orderCode"
            control={control}
            rules={{
              required: t('sim.returning.validation.orderCodeRequired'),
            }}
            render={({ field: { onChange, ref } }) => (
              <Autocomplete
                options={orderOptions || []}
                getOptionLabel={(option) =>
                  typeof option === 'string' ? option : option.orderCode
                }
                value={selectedOrder}
                onChange={(_, newValue) => {
                  handleOrderSelect(newValue)
                  onChange(newValue?.orderCode || '')
                }}
                onInputChange={(_, newInputValue) => onSearchOrder(newInputValue)}
                filterOptions={(x) => x}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    inputRef={ref}
                    label={t('sim.returning.fields.orderCode')}
                    placeholder={t('sim.returning.fields.orderCodePlaceholder')}
                    size="small"
                    error={Boolean(errors.orderCode)}
                    helperText={errors.orderCode?.message}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {/* {isSearching ? <CircularProgress color="inherit" size={20} /> : null} */}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                renderOption={(props, option) => (
                  <li {...props} key={option._id}>
                    <Stack>
                      <div>
                        <strong>{option.orderCode}</strong>
                      </div>
                      <div style={{ fontSize: '0.875rem', color: '#666' }}>
                        {option.customerName} - {option.customerPhoneNumber}
                      </div>
                    </Stack>
                  </li>
                )}
              />
            )}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label={t('sim.returning.fields.customerName')}
            placeholder={t('sim.returning.fields.customerNamePlaceholder')}
            fullWidth
            size="small"
            {...register('customerName', {
              required: t('sim.returning.validation.customerNameRequired'),
            })}
            error={Boolean(errors.customerName)}
            helperText={errors.customerName?.message}
            disabled={Boolean(selectedOrder)}
            sx={{
              '& .MuiInputBase-input.Mui-disabled': {
                cursor: 'not-allowed',
              },
            }}
            InputLabelProps={{
              shrink: Boolean(customerNameValue),
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label={t('sim.returning.fields.customerPhoneNumber')}
            placeholder={!selectedOrder ? t('sim.returning.fields.customerPhoneNumberPlaceholder') : ''}
            fullWidth
            size="small"
            {...register('customerPhoneNumber', {
              required: t('sim.returning.validation.customerPhoneNumberRequired'),
            })}
            error={Boolean(errors.customerPhoneNumber)}
            helperText={
              errors.customerPhoneNumber?.message ??
              t('sim.returning.fields.customerPhoneNumberHelper')
            }
            disabled={Boolean(selectedOrder)}
            sx={{
              '& .MuiInputBase-input.Mui-disabled': {
                cursor: 'not-allowed',
              },
            }}
            InputLabelProps={{
              shrink: Boolean(customerPhoneValue),
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Controller
            name="reason"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('sim.returning.fields.reason')}
                select
                fullWidth
                size="small"
                value={field.value ?? ''}
                onChange={(event) => field.onChange(event.target.value)}
              >
                <MenuItem value="">
                  <em>{t('sim.returning.fields.reasonPlaceholder')}</em>
                </MenuItem>
                {REASON_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField
            label={t('sim.returning.fields.notice')}
            placeholder={t('sim.returning.fields.noticePlaceholder')}
            fullWidth
            multiline
            minRows={3}
            {...register('notice')}
          />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="flex-end"
            spacing={1.5}
          >
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isButtonDisabled}
              fullWidth
              startIcon={
                isCreating ? <CircularProgress size={18} color="inherit" /> : undefined
              }
            >
              {isCreating
                ? t('sim.returning.buttons.submitting', { defaultValue: 'Đang xử lý...' })
                : t('sim.returning.buttons.submit')}
            </Button>
          </Stack>
        </Grid>
      </Grid>
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </form>
  )
}

export default SimReturning
