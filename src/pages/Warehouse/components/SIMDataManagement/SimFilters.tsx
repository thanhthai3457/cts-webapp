import React, { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Checkbox,
  Collapse,
  Grid,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  MenuItem,
} from '@mui/material'
import { useTheme } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import dayjs, { Dayjs } from 'dayjs'
import { DatePicker } from 'antd'
import { NETWORK_VENDORS } from '@/store/feDatabase'
import { ISimFilters } from '@/types/sim'
import { defaultSimFilters, useSimFiltersStore } from '@/store/useSimFiltersStore'

const { RangePicker } = DatePicker

interface SimFiltersProps {
  onFilter?: () => void
}

type MatchTypeField =
  | 'phoneNumberType'
  | 'iccidType'
  | 'imeiType'
  | 'smartpitCodeType'
  | 'vendorType'
  | 'productTypeType'
  | 'optionType'

type TextFilterField = Exclude<keyof ISimFilters, MatchTypeField | 'activeStartDate' | 'activeEndDate' | 'contractStartDate' | 'contractEndDate'>

const SimFilters: React.FC<SimFiltersProps> = ({ onFilter }) => {
  const { t } = useTranslation()
  const theme = useTheme()
  const { simFilters, applyFilters } = useSimFiltersStore()
  const [formValues, setFormValues] = useState<ISimFilters>(simFilters)
  const [open, setOpen] = useState(true)

  useEffect(() => {
    setFormValues(simFilters)
  }, [simFilters])

  const tooltipContent = useMemo(
    () => (
      <Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Checkbox
            size="small"
            checked
            color="primary"
            disableRipple
            onChange={() => {}}
            onClick={(event) => event.preventDefault()}
            sx={{
              '&.Mui-checked': {
                color: theme.palette.primary.main,
              },
            }}
          />
          <Typography variant="body2">{t('warehouse.simStatus.filters.exact')}</Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Checkbox
            size="small"
            color="primary"
            disableRipple
            checked={false}
            onChange={() => {}}
            onClick={(event) => event.preventDefault()}
            sx={{
              color: theme.palette.text.secondary,
            }}
          />
          <Typography variant="body2">{t('warehouse.simStatus.filters.fuzzy')}</Typography>
        </Stack>
      </Box>
    ),
    [t, theme.palette.primary.main, theme.palette.text.secondary]
  )

  const handleTextChange = (field: TextFilterField) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleMatchTypeChange = (field: MatchTypeField) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormValues((prev) => ({ ...prev, [field]: event.target.checked ? 'equal' : 'like' }))
  }

  const handleDateChange =
    (field: 'activeStartDate' | 'activeEndDate' | 'contractStartDate' | 'contractEndDate') =>
    (value: Dayjs | null) => {
      setFormValues((prev) => ({ ...prev, [field]: value ? value.format('YYYY-MM-DD') : '' }))
    }

  const handleFilter = () => {
    applyFilters(formValues)
    onFilter?.()
  }

  const handleReset = () => {
    const next = { ...defaultSimFilters }
    setFormValues(next)
    applyFilters(next)
    onFilter?.()
  }

  const renderTextFilter = (field: TextFilterField, typeField: MatchTypeField, label: string) => (
    <Stack direction="row" spacing={1} alignItems="center">
      <TextField
        fullWidth
        label={label}
        value={formValues[field]}
        onChange={handleTextChange(field)}
        size="small"
      />
      <Tooltip
        title={tooltipContent}
        arrow
        placement="top"
        slotProps={{
          tooltip: {
            sx: {
              bgcolor: '#fff',
              color: 'text.primary',
              boxShadow: 3,
              borderRadius: 1,
              p: 1.5,
            },
          },
          arrow: {
            sx: {
              color: '#fff',
            },
          },
        }}
      >
        <Checkbox
          size="small"
          checked={formValues[typeField] === 'equal'}
          onChange={handleMatchTypeChange(typeField)}
          color="primary"
          inputProps={{ 'aria-label': t('warehouse.simStatus.filters.instruction') }}
        />
      </Tooltip>
    </Stack>
  )

  return (
    <Paper elevation={0} sx={{ borderRadius: 2, p: 2, border: '1px solid #e5e7eb' }}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="subtitle1" fontWeight={600}>
            {t('warehouse.simStatus.filters.filterButton')}
          </Typography>
          <Button size="small" onClick={() => setOpen((prev) => !prev)}>
            {open ? t('warehouse.simStatus.filters.collapse') : t('warehouse.simStatus.filters.expand')}
          </Button>
        </Stack>

        <Collapse in={open}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Checkbox
            size="small"
            checked
            color="primary"
            disableRipple
            onChange={() => {}}
            onClick={(event) => event.preventDefault()}
            sx={{
              '&.Mui-checked': {
                color: theme.palette.primary.main,
              },
            }}
          />
          <Typography variant="body2" color="text.secondary">
            {t('warehouse.simStatus.filters.instruction')}
          </Typography>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={1}>
              <Typography variant="subtitle2">{t('warehouse.simInput.fields.activeDate')}</Typography>
              <RangePicker
                style={{ width: '100%' }}
                value={[
                  formValues.activeStartDate ? dayjs(formValues.activeStartDate) : null,
                  formValues.activeEndDate ? dayjs(formValues.activeEndDate) : null,
                ]}
                format="YYYY-MM-DD"
                onChange={(values) => {
                  const [start, end] = values || []
                  handleDateChange('activeStartDate')(start ?? null)
                  handleDateChange('activeEndDate')(end ?? null)
                }}
              />
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack spacing={1}>
              <Typography variant="subtitle2">{t('warehouse.simInput.fields.contractTerm')}</Typography>
              <RangePicker
                style={{ width: '100%' }}
                value={[
                  formValues.contractStartDate ? dayjs(formValues.contractStartDate) : null,
                  formValues.contractEndDate ? dayjs(formValues.contractEndDate) : null,
                ]}
                format="YYYY-MM-DD"
                onChange={(values) => {
                  const [start, end] = values || []
                  handleDateChange('contractStartDate')(start ?? null)
                  handleDateChange('contractEndDate')(end ?? null)
                }}
              />
            </Stack>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            {renderTextFilter('phoneNumber', 'phoneNumberType', t('warehouse.simInput.fields.phoneNumber'))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {renderTextFilter('iccid', 'iccidType', t('warehouse.simInput.fields.iccid'))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {renderTextFilter('imei', 'imeiType', t('warehouse.simInput.fields.imei'))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {renderTextFilter('smartpitCode', 'smartpitCodeType', t('warehouse.simInput.fields.smartpitCode'))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {renderTextFilter('vendor', 'vendorType', t('warehouse.simInput.fields.vendor'))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {renderTextFilter('productType', 'productTypeType', t('warehouse.simInput.fields.productType'))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            {renderTextFilter('option', 'optionType', t('warehouse.simInput.fields.option'))}
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              select
              fullWidth
              size="small"
              label={t('warehouse.simInput.fields.networkVendor')}
              value={formValues.networkVendor}
              onChange={handleTextChange('networkVendor')}
            >
              <MenuItem value="">{t('warehouse.simStatus.filters.allNetworks')}</MenuItem>
              {NETWORK_VENDORS.map((vendor) => (
                <MenuItem key={vendor._id} value={vendor._id}>
                  {vendor.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>

        <Stack direction="row" justifyContent="flex-end" spacing={1}>
          <Button variant="outlined" size="small" onClick={handleReset}>
            {t('warehouse.simStatus.filters.reset')}
          </Button>
          <Button variant="contained" size="small" onClick={handleFilter}>
            {t('warehouse.simStatus.filters.filterButton')}
          </Button>
        </Stack>
        </Collapse>
      </Stack>
    </Paper>
  )
}

export default SimFilters
