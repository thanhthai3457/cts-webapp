import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Stack, Typography } from '@mui/material'
import HandInput from './handInput'
import ExcelInput from './excelInput'
import TodayInputedSims from './TodayInputedSims'

const SIMInput: React.FC = () => {
  const { t } = useTranslation()
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleSimAdded = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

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
        {t('warehouse.simInput.title')}
      </Typography>

      <Stack spacing={3}>
        <ExcelInput onSuccess={handleSimAdded} />
        <HandInput onSuccess={handleSimAdded} />
        <TodayInputedSims refreshTrigger={refreshTrigger} />
      </Stack>
    </Box>
  )
}

export default SIMInput
