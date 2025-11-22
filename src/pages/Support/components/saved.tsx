import { useCallback, useEffect, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { UploadCloud, Trash2 } from 'lucide-react'
import { useSupportPendingOrdersQuery } from '../../../api/orders/queries'
import {
  getSupportOrderDetail,
  type PendingOrder,
  type SupportDraftOrder,
  type SupportOrderDetail,
} from '../../../api/orders'
import { useSalesQuery } from '../../../api/account/queries'
import type { SaleAccount } from '../../../api/account'
import {
  DATA_SIM_V2,
  MY050_OPTIONS,
  CTS_VN_OPTIONS,
  INITIAL_OPTIONS,
  CALL_OPTION_PLANS,
  PRODUCT_TYPE_OPTIONS,
  DATA_PRODUCT,
  DELIVERY_TIME_OPTIONS,
  RETURN_PRODUCT_OPTIONS,
  PROMOTION_CODE_OPTIONS,
  DEALING_CHANNEL_OPTIONS,
  DELIVERY_METHOD_OPTIONS,
  REGISTRATION_TYPE_OPTIONS,
} from '@/store/feDatabase'
import { Notification } from '../../../components/feedback/Notification'
import { LinearFetchIndicator } from '../../../components/feedback/LinearFetchIndicator'
import { useLanguageStore, type SupportedLanguage } from '../../../store/useLanguageStore'
import { TFunction } from 'i18next'

type CommonInfoFormValues = {
  ctsvn: string
  saleId: string
  affiliateNumber: string
  cost: string
  startCollectFee: string
  address: string
  customerPhoneNumber: string
  mbd: string
  receiveDate: string
  deliveryTime: string
  initial: string
  dealingChannel: string
  customerContactInformation: string
  debt: string
  smartpitCode: string
  my050: string
  returnFormerProduct: string
  billFiles: File[]
}

type OrderEntryFormValues = {
  orderCode: string
  customerName: string
  registrationType: string
  productType: string
  productPackageId: string
  simDcmPlanId: string
  callOptionId: string
  activeDate: string
  simExpiration: string
  codPayment: string
  deliveryMethod: string
  zairyuCards: File[]
  notice: string
  simExpirationPhone: string
  totalStartPayment: string
  monthlyFee: string
  promotionCode: string
}

type NewSupportSaleFormValues = {
  common: CommonInfoFormValues
  orders: OrderEntryFormValues[]
}

type CommonFieldKey = keyof CommonInfoFormValues
type OrderFieldKey = keyof Omit<OrderEntryFormValues, 'orderCode' | 'zairyuCards'>

type OrderFieldConfig = {
  key: OrderFieldKey
  type?: 'text' | 'select' | 'number' | 'date' | 'textarea'
  label: string
}

type NotificationPayload = { message: string; severity: 'success' | 'error' | 'info' }
type TranslateFn = TFunction<'translation', undefined>

const GRID_ITEM_PROPS = { xs: 12, sm: 6, md: 4, lg: 3 } as const
const WIDE_GRID_ITEM_PROPS = { xs: 12, sm: 12, md: 6, lg: 4 } as const
const MAX_UPLOAD_FILES = 5

const toDateInputValue = (value?: string | number | null): string => {
  if (!value && value !== 0) return ''
  if (typeof value === 'number') {
    const iso = new Date(value).toISOString()
    return iso.slice(0, 10)
  }
  if (typeof value === 'string') {
    const [date] = value.split('T')
    return date ?? value
  }
  return ''
}

const getOrderIdentifier = (order: PendingOrder): string | number | null => {
  if (!order) return null
  return order._id ?? order.orderCode ?? null
}

const createCommonDefaults = (draft?: SupportDraftOrder | null): CommonInfoFormValues => ({
  ctsvn: draft?.ctsvn ?? '',
  saleId: draft?.saleId ?? '',
  affiliateNumber: draft?.affiliateNumber ?? '',
  cost: draft?.cost != null ? String(draft.cost) : '',
  startCollectFee: toDateInputValue(draft?.startCollectFee as string | number | null),
  address: draft?.address ?? '',
  customerPhoneNumber: draft?.customerPhoneNumber ?? '',
  mbd: draft?.mbd ?? '',
  receiveDate: toDateInputValue(draft?.receiveDate ?? null),
  deliveryTime: draft?.deliveryTime ?? '',
  initial: draft?.initial ?? '',
  dealingChannel: draft?.dealingChannel ?? '',
  customerContactInformation: draft?.customerContactInformation ?? '',
  debt: draft?.debt != null ? String(draft.debt) : '',
  smartpitCode: draft?.smartpitCode ?? '',
  my050: draft?.my050 ?? '',
  returnFormerProduct: draft?.returnFormerProduct ?? '',
  billFiles: [],
})

const createOrderDefaults = (detail: SupportOrderDetail): OrderEntryFormValues => ({
  orderCode: detail.orderCode ?? '',
  customerName: detail.customerName ?? '',
  registrationType: detail.registrationType ?? '',
  productType: detail.productType ?? '',
  productPackageId: detail.productPackageId ?? '',
  simDcmPlanId: detail.simDcmPlanId ?? '',
  callOptionId: detail.callOptionId ?? '',
  activeDate: toDateInputValue(detail.activeDate),
  simExpiration: toDateInputValue(detail.simExpiration),
  codPayment: detail.codPayment != null ? String(detail.codPayment) : '',
  deliveryMethod: detail.deliveryMethod ?? '',
  zairyuCards: [],
  notice: detail.notice ?? '',
  simExpirationPhone: detail.simExpirationNumber ?? '',
  totalStartPayment: detail.totalStartPayment != null ? String(detail.totalStartPayment) : '',
  monthlyFee: detail.monthlyFee != null ? String(detail.monthlyFee) : '',
  promotionCode: detail.promotionCode ?? '',
})

const resolveCallOptionLabel = (language: SupportedLanguage, optionId: string): string => {
  const option = CALL_OPTION_PLANS.find((item) => item._id === optionId)
  if (!option) return ''
  if (language === 'en') return option.saleEnDisplay
  if (language === 'jp') return option.supportDisplay
  return option.saleViDisplay
}

const FileUploadField = ({
  label,
  disabled,
  helperText,
  onFilesSelected,
}: {
  label: string
  disabled: boolean
  helperText?: string
  onFilesSelected: (files: File[]) => void
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    onFilesSelected(files)
    event.target.value = ''
  }

  return (
    <Stack spacing={0.5}>
      <Button
        variant="outlined"
        component="label"
        startIcon={<UploadCloud size={18} />}
        disabled={disabled}
        sx={{ width: 'fit-content' }}
      >
        {label}
        <input type="file" hidden multiple onChange={handleChange} />
      </Button>
      {helperText && (
        <Typography variant="caption" color="text.secondary">
          {helperText}
        </Typography>
      )}
    </Stack>
  )
}

const ExistingFiles = ({ files }: { files: string[] }) => {
  if (!files.length) return null

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap">
      {files.map((file) => (
        <Chip key={file} label={file.split('/').pop() ?? file} size="small" />
      ))}
    </Stack>
  )
}

const UploadedFiles = ({
  files,
  disabled,
  onRemove,
}: {
  files: File[]
  disabled: boolean
  onRemove: (index: number) => void
}) => {
  if (!files.length) return null

  return (
    <Stack spacing={1}>
      {files.map((file, index) => (
        <Stack key={`${file.name}-${index}`} direction="row" spacing={1} alignItems="center">
          <Chip label={file.name} size="small" />
          <Button
            size="small"
            variant="text"
            color="error"
            startIcon={<Trash2 size={14} />}
            disabled={disabled}
            onClick={() => onRemove(index)}
          >
            Remove
          </Button>
        </Stack>
      ))}
    </Stack>
  )
}

export const NewSupportSale = () => {
  const { t } = useTranslation()
  const language = useLanguageStore((state) => state.language)

  const {
    data: supportPendingOrders,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useSupportPendingOrdersQuery()

  const draftOrders = supportPendingOrders?.data ?? []

  const {
    data: sales = [],
    isLoading: isSalesLoading,
    isError: isSalesError,
    refetch: refetchSales,
  } = useSalesQuery<SaleAccount[]>()

  const [notification, setNotification] = useState<{ open: boolean } & NotificationPayload>({
    open: false,
    message: '',
    severity: 'info',
  })

  const handleNotify = useCallback((payload: NotificationPayload) => {
    setNotification({ open: true, ...payload })
  }, [])

  const handleCloseNotification = () => {
    setNotification((prev) => ({ ...prev, open: false }))
  }

  return (
    <Stack spacing={3}>
      <LinearFetchIndicator active={isFetching && !isLoading} />

      <Typography variant="h6" fontWeight={700}>
        Support Sale v2
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <Button variant="outlined" onClick={() => refetch()} disabled={isFetching}>
          {t('supportSale.actions.refresh')}
        </Button>
        <Button variant="outlined" onClick={() => refetchSales()} disabled={isSalesLoading}>
          {t('supportSale.actions.retry')}
        </Button>
      </Stack>

      {isError && (
        <Alert severity="error">
          {error instanceof Error ? error.message : t('supportSale.errors.fetchOrders')}
        </Alert>
      )}

      {isSalesError && <Alert severity="error">{t('supportSale.errors.salesFetch')}</Alert>}

      {!draftOrders.length && !isLoading ? (
        <Alert severity="info">{t('supportSale.common.noDrafts')}</Alert>
      ) : (
        <Stack spacing={3}>
          {draftOrders.map((draft) => (
            <DraftOrderCard
              key={String(draft._id ?? draft.draftOrderCode)}
              draft={draft}
              sales={sales}
              isSalesLoading={isSalesLoading}
              language={language}
              t={t}
              onNotify={handleNotify}
            />
          ))}
        </Stack>
      )}

      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </Stack>
  )
}

type DraftOrderCardProps = {
  draft: SupportDraftOrder
  sales: SaleAccount[]
  isSalesLoading: boolean
  language: SupportedLanguage
  t: TranslateFn
  onNotify: (payload: NotificationPayload) => void
}

const DraftOrderCard = ({
  draft,
  sales,
  isSalesLoading,
  language,
  t,
  onNotify,
}: DraftOrderCardProps) => {
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [existingZairyu, setExistingZairyu] = useState<Record<string, string[]>>({})
  const [isFetchingDetails, setIsFetchingDetails] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  const form = useForm<NewSupportSaleFormValues>({
    mode: 'onChange',
    defaultValues: {
      common: createCommonDefaults(draft),
      orders: [],
    },
  })

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    register,
    getValues,
    formState: { isDirty },
  } = form

  const watchedOrders = useWatch({ control, name: 'orders' }) ?? []
  const billFiles = useWatch({ control, name: 'common.billFiles' }) ?? []
  const existingBillKeys = Array.isArray(draft.billImageKeys)
    ? draft.billImageKeys.filter(Boolean).map(String)
    : []
  const handleCommonBillUpload = (files: File[]) => {
    const next = [...billFiles, ...files].slice(0, MAX_UPLOAD_FILES)
    setValue('common.billFiles', next, { shouldDirty: true })
  }

  const handleRemoveCommonBill = (index: number) => {
    const next = billFiles.filter((_, fileIndex) => fileIndex !== index)
    setValue('common.billFiles', next, { shouldDirty: true })
  }

  useEffect(() => {
    let cancelled = false

    const fetchDetails = async () => {
      setIsFetchingDetails(true)
      setDetailError(null)
      setExistingZairyu({})

      try {
        const details = await Promise.all(
          (draft.orders ?? []).map(async (order) => {
            const identifier = getOrderIdentifier(order)
            if (!identifier) throw new Error('Missing order identifier')
            return getSupportOrderDetail(String(identifier))
          })
        )

        if (cancelled) return

        const zairyuMap: Record<string, string[]> = {}
        details.forEach((detail) => {
          if (!detail.orderCode) return
          zairyuMap[detail.orderCode] = Array.isArray(detail.zairyuCardKeys)
            ? detail.zairyuCardKeys.filter(Boolean).map(String)
            : []
        })

        setExistingZairyu(zairyuMap)

        reset({
          common: createCommonDefaults(draft),
          orders: details.map((detail) => createOrderDefaults(detail)),
        })
      } catch (err) {
        if (cancelled) return
        const message = err instanceof Error ? err.message : t('supportSale.errors.loadDetail')
        setDetailError(message)
        onNotify({ message, severity: 'error' })
        reset({
          common: createCommonDefaults(draft),
          orders: [],
        })
      } finally {
        if (!cancelled) {
          setIsFetchingDetails(false)
        }
      }
    }

    fetchDetails()
    return () => {
      cancelled = true
    }
  }, [draft, reset, t, onNotify])

  const selectPlaceholder = t('supportSale.options.selectPlaceholder')

  const orderFieldConfigMap: Record<OrderFieldKey, OrderFieldConfig> = {
    registrationType: {
      key: 'registrationType',
      label: t('supportSale.fields.registrationType'),
      type: 'select',
    },
    productType: {
      key: 'productType',
      label: t('supportSale.fields.productType'),
      type: 'select',
    },
    customerName: {
      key: 'customerName',
      label: t('supportSale.fields.customerName'),
      type: 'text',
    },
    productPackageId: {
      key: 'productPackageId',
      label: t('supportSale.fields.productPackage'),
      type: 'select',
    },
    simDcmPlanId: {
      key: 'simDcmPlanId',
      label: t('supportSale.fields.simDcmPlan'),
      type: 'select',
    },
    callOptionId: {
      key: 'callOptionId',
      label: t('supportSale.fields.callOption'),
      type: 'select',
    },
    activeDate: {
      key: 'activeDate',
      label: t('supportSale.fields.activeDate'),
      type: 'date',
    },
    simExpiration: {
      key: 'simExpiration',
      label: t('supportSale.fields.simExpiryDate'),
      type: 'date',
    },
    deliveryMethod: {
      key: 'deliveryMethod',
      label: t('supportSale.fields.deliveryMethod'),
      type: 'select',
    },
    codPayment: {
      key: 'codPayment',
      label: t('supportSale.fields.codPayment'),
      type: 'number',
    },
    notice: {
      key: 'notice',
      label: t('supportSale.fields.note'),
      type: 'textarea',
    },
    simExpirationPhone: {
      key: 'simExpirationPhone',
      label: t('supportSale.fields.expiredSimPhone') ?? 'SĐT sim hết hạn',
      type: 'text',
    },
    totalStartPayment: {
      key: 'totalStartPayment',
      label: t('supportSale.fields.totalStartPayment'),
      type: 'number',
    },
    monthlyFee: {
      key: 'monthlyFee',
      label: t('supportSale.fields.monthlyFee'),
      type: 'number',
    },
    promotionCode: {
      key: 'promotionCode',
      label: t('supportSale.fields.promotionCode'),
      type: 'select',
    },
  }

  type LayoutItem =
    | { type: 'zairyu' }
    | { type: 'common'; field: CommonFieldKey }
    | { type: 'perOrder'; field: OrderFieldKey }
    | { type: 'special'; field: 'bill' }

  const layoutSequence: LayoutItem[] = [
    { type: 'zairyu' },
    { type: 'common', field: 'ctsvn' },
    { type: 'common', field: 'saleId' },
    { type: 'common', field: 'affiliateNumber' },
    { type: 'common', field: 'cost' },
    { type: 'common', field: 'startCollectFee' },
    { type: 'perOrder', field: 'registrationType' },
    { type: 'perOrder', field: 'productType' },
    { type: 'perOrder', field: 'customerName' },
    { type: 'common', field: 'mbd' },
    { type: 'common', field: 'address' },
    { type: 'common', field: 'customerPhoneNumber' },
    { type: 'perOrder', field: 'productPackageId' },
    { type: 'perOrder', field: 'simDcmPlanId' },
    { type: 'perOrder', field: 'callOptionId' },
    { type: 'perOrder', field: 'activeDate' },
    { type: 'perOrder', field: 'simExpiration' },
    { type: 'common', field: 'receiveDate' },
    { type: 'perOrder', field: 'deliveryMethod' },
    { type: 'perOrder', field: 'codPayment' },
    { type: 'common', field: 'deliveryTime' },
    { type: 'perOrder', field: 'notice' },
    { type: 'perOrder', field: 'simExpirationPhone' },
    { type: 'perOrder', field: 'totalStartPayment' },
    { type: 'perOrder', field: 'monthlyFee' },
    { type: 'common', field: 'initial' },
    { type: 'common', field: 'debt' },
    { type: 'special', field: 'bill' },
    { type: 'common', field: 'smartpitCode' },
    { type: 'common', field: 'dealingChannel' },
    { type: 'common', field: 'customerContactInformation' },
    { type: 'common', field: 'my050' },
    { type: 'common', field: 'returnFormerProduct' },
    { type: 'perOrder', field: 'promotionCode' },
  ]

  const renderCommonField = (fieldKey: CommonFieldKey) => {
    if (fieldKey === 'billFiles') return null
    const name = `common.${fieldKey}` as const
    const gridKey = `common-${fieldKey}`

    return (
      <Grid size={GRID_ITEM_PROPS} key={gridKey}>
        <Controller
          control={control}
          name={name}
          render={({ field }) => {
            switch (fieldKey) {
              case 'ctsvn':
                return (
                  <TextField {...field} select fullWidth label={t('supportSale.fields.ctsVn')}>
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {CTS_VN_OPTIONS.map((option) => (
                      <MenuItem key={option._id} value={option._id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )
              case 'saleId':
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t('supportSale.fields.sale')}
                    disabled={isSalesLoading}
                  >
                    <MenuItem value="">
                      <em>
                        {isSalesLoading
                          ? t('supportSale.actions.loading')
                          : selectPlaceholder}
                      </em>
                    </MenuItem>
                    {sales.map((sale) => (
                      <MenuItem key={sale._id} value={sale._id}>
                        {sale.name ?? sale.username ?? sale._id}
                      </MenuItem>
                    ))}
                  </TextField>
                )
              case 'affiliateNumber':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('supportSale.fields.affiliateNumber')}
                  />
                )
              case 'cost':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t('supportSale.fields.cost')}
                  />
                )
              case 'startCollectFee':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="date"
                    label={t('supportSale.fields.startCollectFee')}
                    InputLabelProps={{ shrink: true }}
                  />
                )
              case 'customerPhoneNumber':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('supportSale.fields.phoneNumber')}
                  />
                )
              case 'mbd':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('supportSale.fields.postalCode')}
                  />
                )
              case 'address':
                return (
                  <TextField {...field} fullWidth label={t('supportSale.fields.address')} />
                )
              case 'receiveDate':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="date"
                    label={t('supportSale.fields.receiveDate')}
                    InputLabelProps={{ shrink: true }}
                  />
                )
              case 'deliveryTime':
                return (
                  <TextField {...field} select fullWidth label={t('supportSale.fields.deliveryTime')}>
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {DELIVERY_TIME_OPTIONS.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                )
              case 'initial':
                return (
                  <TextField {...field} select fullWidth label={t('supportSale.fields.initial')}>
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {INITIAL_OPTIONS.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                )
              case 'debt':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t('supportSale.fields.debtAmount')}
                  />
                )
              case 'smartpitCode':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('supportSale.fields.smartpitCode')}
                  />
                )
              case 'dealingChannel':
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t('supportSale.fields.dealingChannel')}
                  >
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {DEALING_CHANNEL_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </MenuItem>
                    ))}
                  </TextField>
                )
              case 'customerContactInformation':
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t('supportSale.fields.customerContactInformation')}
                  />
                )
              case 'my050':
                return (
                  <TextField {...field} select fullWidth label={t('supportSale.fields.my050')}>
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {MY050_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </MenuItem>
                    ))}
                  </TextField>
                )
              case 'returnFormerProduct':
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t('supportSale.fields.returnOldProduct')}
                  >
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {RETURN_PRODUCT_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </MenuItem>
                    ))}
                  </TextField>
                )
              default:
                return <TextField {...field} fullWidth />
            }
          }}
        />
      </Grid>
    )
  }

  const renderPerOrderField = (fieldKey: OrderFieldKey) => {
    if (!watchedOrders.length) return null
    const config = orderFieldConfigMap[fieldKey]
    if (!config) return null
    return (
      <Stack spacing={1.5} key={`per-${fieldKey}`}>
        <Typography variant="subtitle2" fontWeight={600}>
          {config.label}
        </Typography>
        <Grid container spacing={2}>
          {watchedOrders.map((order, index) => (
            <Grid
              key={`${order.orderCode || index}-${fieldKey}`}
              size={config.key === 'notice' ? WIDE_GRID_ITEM_PROPS : GRID_ITEM_PROPS}
            >
              <Stack spacing={0.75}>
                <input
                  type="hidden"
                  {...register(`orders.${index}.orderCode` as const)}
                  defaultValue={order.orderCode}
                />
                <Controller
                  control={control}
                  name={`orders.${index}.${fieldKey}` as const}
                  render={({ field }) => {
                    const commonProps = {
                      ...field,
                      fullWidth: true,
                      size: 'small' as const,
                      label: order.orderCode || t('supportSale.common.placeholder'),
                    }
                    switch (fieldKey) {
                      case 'registrationType':
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {REGISTRATION_TYPE_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {t(option.labelKey)}
                              </MenuItem>
                            ))}
                          </TextField>
                        )
                      case 'productType':
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {PRODUCT_TYPE_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {t(option.labelKey)}
                              </MenuItem>
                            ))}
                          </TextField>
                        )
                      case 'productPackageId':
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {DATA_PRODUCT.map((option) => (
                              <MenuItem key={option._id} value={option._id}>
                                {option.name}
                              </MenuItem>
                            ))}
                          </TextField>
                        )
                      case 'simDcmPlanId':
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {DATA_SIM_V2.map((option) => (
                              <MenuItem key={option._id} value={option._id}>
                                {option.supportDisplay}
                              </MenuItem>
                            ))}
                          </TextField>
                        )
                      case 'callOptionId':
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {CALL_OPTION_PLANS.map((option) => (
                              <MenuItem key={option._id} value={option._id}>
                                {resolveCallOptionLabel(language, option._id)}
                              </MenuItem>
                            ))}
                          </TextField>
                        )
                      case 'deliveryMethod':
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {DELIVERY_METHOD_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {option.labels[language] ?? option.labels.vi}
                              </MenuItem>
                            ))}
                          </TextField>
                        )
                      case 'promotionCode':
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {PROMOTION_CODE_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {t(option.labelKey)}
                              </MenuItem>
                            ))}
                          </TextField>
                        )
                      case 'notice':
                        return <TextField {...commonProps} multiline minRows={3} />
                      case 'activeDate':
                      case 'simExpiration':
                        return (
                          <TextField
                            {...commonProps}
                            type="date"
                            InputLabelProps={{ shrink: true }}
                          />
                        )
                      case 'codPayment':
                      case 'totalStartPayment':
                      case 'monthlyFee':
                        return <TextField {...commonProps} type="number" />
                      default:
                        return <TextField {...commonProps} />
                    }
                  }}
                />
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Stack>
    )
  }

  const renderZairyuSection = () => {
    if (!watchedOrders.length) return null
    return (
      <Stack spacing={1.5} key="zairyu-section">
        <Typography variant="subtitle2" fontWeight={600}>
          {t('supportSale.fields.zairyu')}
        </Typography>
        {watchedOrders.map((order, index) => {
          const code = order.orderCode || String(index + 1)
          return (
            <Paper key={`${code}-zairyu`} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack spacing={1.5}>
                <Typography variant="body2" fontWeight={700}>
                  {code}
                </Typography>

                <ExistingFiles files={existingZairyu[code] ?? []} />

                <FileUploadField
                  label={t('supportSale.actions.uploadZairyu')}
                  helperText={t('supportSale.fields.zairyuHelper')}
                  disabled={isFetchingDetails}
                  onFilesSelected={(files) => handleUploadZairyu(index, files)}
                />

                <UploadedFiles
                  files={order.zairyuCards ?? []}
                  disabled={isFetchingDetails}
                  onRemove={(fileIndex) => handleRemoveUploaded(index, fileIndex)}
                />
              </Stack>
            </Paper>
          )
        })}
      </Stack>
    )
  }

  const renderBillSection = () => {
    if (!existingBillKeys.length && !billFiles.length) {
      return (
        <Stack spacing={1.5} key="bill-section">
          <Typography variant="subtitle2" fontWeight={600}>
            {t('supportSale.common.billTitle')}
          </Typography>
          <FileUploadField
            label={t('supportSale.actions.uploadBill')}
            helperText={t('supportSale.common.billHelper')}
            disabled={false}
            onFilesSelected={handleCommonBillUpload}
          />
          <Typography variant="body2" color="text.secondary">
            {t('supportSale.common.noFiles')}
          </Typography>
        </Stack>
      )
    }

    return (
      <Stack spacing={1.5} key="bill-section">
        <Typography variant="subtitle2" fontWeight={600}>
          {t('supportSale.common.billTitle')}
        </Typography>
        <FileUploadField
          label={t('supportSale.actions.uploadBill')}
          helperText={t('supportSale.common.billHelper')}
          disabled={false}
          onFilesSelected={handleCommonBillUpload}
        />
        <ExistingFiles files={existingBillKeys} />
        <UploadedFiles
          files={billFiles}
          disabled={false}
          onRemove={handleRemoveCommonBill}
        />
      </Stack>
    )
  }

  const handleUploadZairyu = (index: number, files: File[]) => {
    const current = getValues(`orders.${index}.zairyuCards`) ?? []
    const next = [...current, ...files].slice(0, MAX_UPLOAD_FILES)
    setValue(`orders.${index}.zairyuCards`, next, { shouldDirty: true })
  }

  const handleRemoveUploaded = (orderIndex: number, fileIndex: number) => {
    const current = getValues(`orders.${orderIndex}.zairyuCards`) ?? []
    const next = current.filter((_, idx) => idx !== fileIndex)
    setValue(`orders.${orderIndex}.zairyuCards`, next, { shouldDirty: true })
  }

  const onSubmit = (values: NewSupportSaleFormValues) => {
    const ordersPayload = values.orders.reduce<Record<string, Omit<OrderEntryFormValues, 'orderCode'>>>(
      (acc, entry) => {
        if (!entry.orderCode) return acc
        const { orderCode, ...rest } = entry
        acc[orderCode] = rest
        return acc
      },
      {}
    )

    const payload = {
      draftOrder: {
        ...values.common,
        orders: ordersPayload,
      },
    }

    console.log('SupportSaleV2 payload', payload)
    onNotify({ message: t('supportSale.messages.commonSaved'), severity: 'success' })
  }

  const orderCodes = (draft.orders ?? []).map(
    (order) => order.orderCode ?? String(getOrderIdentifier(order) ?? '')
  )
  const quantity = draft.quantity ?? watchedOrders.length ?? orderCodes.length

  const sections: React.ReactNode[] = []
  let pendingCommon: React.ReactNode[] = []
  const flushCommon = () => {
    if (!pendingCommon.length) return
    sections.push(
      <Grid container spacing={2} key={`common-group-${sections.length}`}>
        {pendingCommon}
      </Grid>
    )
    pendingCommon = []
  }

  layoutSequence.forEach((item) => {
    if (item.type === 'common') {
      const node = renderCommonField(item.field)
      if (node) pendingCommon.push(node)
      return
    }

    flushCommon()

    if (item.type === 'perOrder') {
      const node = renderPerOrderField(item.field)
      if (node) sections.push(node)
      return
    }

    if (item.type === 'zairyu') {
      const node = renderZairyuSection()
      if (node) sections.push(node)
      return
    }

    if (item.type === 'special' && item.field === 'bill') {
      const node = renderBillSection()
      if (node) sections.push(node)
    }
  })
  flushCommon()

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 2 }}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          spacing={1.5}
          alignItems={{ xs: 'flex-start', md: 'center' }}
        >
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Đơn hàng
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('supportSale.summary.alert', { count: quantity })}
            </Typography>
          </Box>
          <Button variant="text" onClick={() => setIsCollapsed((prev) => !prev)}>
            {isCollapsed ? 'Chi tiết' : 'Thu gọn'}
          </Button>
        </Stack>

        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {t('supportSale.common.relatedOrders')}
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {orderCodes.map((code) => (
              <Chip key={code} label={code} size="small" color="primary" />
            ))}
          </Stack>
        </Box>

        <Collapse in={!isCollapsed} timeout="auto" unmountOnExit={false}>
          <Stack spacing={3}>
            {detailError && <Alert severity="error">{detailError}</Alert>}

            {isFetchingDetails && (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={20} />
                <Typography variant="body2">{t('supportSale.detail.loading')}</Typography>
              </Stack>
            )}

            {!isFetchingDetails && !watchedOrders.length && (
              <Alert severity="info">{t('supportSale.common.selectOrder')}</Alert>
            )}

            {sections}

            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button variant="outlined" onClick={() => reset()}>
                {t('supportSale.actions.cancel')}
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit(onSubmit)}
                disabled={!isDirty || !watchedOrders.length || isFetchingDetails}
              >
                {t('supportSale.actions.save')}
              </Button>
            </Stack>
          </Stack>
        </Collapse>
      </Stack>
    </Paper>
  )
}
