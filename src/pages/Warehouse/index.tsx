import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Paper, Stack, Tab, Tabs } from '@mui/material'
import SIMInput from './components/SIMInput'
import SIMDataManagement from './components/SIMDataManagement'
import SIMReturn from './components/SIMReturn'
import theme from '@/styles/theme'

type WarehouseTabValue = 'simInput' | 'simStatus' | 'simReturn'

const Warehouse = () => {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<WarehouseTabValue>('simInput')

  const tabItems = useMemo(
    () => [
      { label: t('warehouse.tabs.simInput'), value: 'simInput' as const },
      { label: t('warehouse.tabs.simStatus'), value: 'simStatus' as const },
      { label: t('warehouse.tabs.simReturn'), value: 'simReturn' as const },
    ],
    [t]
  )

  const tabSpacingSx = {
    px: { xs: 2, md: 4 },
    py: { xs: 2 },
    bgcolor: '#f5f5f7',
    minHeight: '100%',
  } as const

  return (
    <Box sx={tabSpacingSx}>
      <Stack spacing={2.5}>
        <Paper elevation={0} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                minHeight: 48,
              },
              '& .Mui-selected': {
                color: theme.palette.primary.main,
              },
              '& .MuiTabs-indicator': {
                backgroundColor: theme.palette.primary.main,
              },
            }}
          >
            {tabItems.map((tab) => (
              <Tab key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>
        </Paper>

        <Box sx={{ minHeight: '60vh' }}>
          {activeTab === 'simInput' && <SIMInput />}
          {activeTab === 'simStatus' && <SIMDataManagement />}
          {activeTab === 'simReturn' && <SIMReturn />}
        </Box>
      </Stack>
    </Box>
  )
}

export default Warehouse
