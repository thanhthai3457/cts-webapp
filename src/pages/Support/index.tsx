import { useMemo, useState } from 'react'
import { Box, Paper, Stack, Tab, Tabs } from '@mui/material'
import { SupportSale } from './components/SupportSale'
import { SupportJapan } from './components/SupportJapan'
import { SimReturn } from './components/SimReturn'
import { SimHandling } from './components/SimHandling'

export type SupportTabValue =
  | 'supportSale'
  | 'supportSaleV2'
  | 'supportJapan'
  | 'simReturn'
  | 'simHandling'

const tabSpacingSx = {
  px: { xs: 2, md: 4 },
  py: { xs: 2 },
  bgcolor: '#f5f5f7',
  minHeight: '100%',
} as const

const Support = () => {
  const [activeTab, setActiveTab] = useState<SupportTabValue>('supportSale')

  const tabItems = useMemo(
    () => [
      { label: 'Support Sale', value: 'supportSale' as const },
      { label: 'Support Team Nhật', value: 'supportJapan' as const },
      { label: 'Báo trả SIM', value: 'simReturn' as const },
      { label: 'Xử lý SIM', value: 'simHandling' as const },
    ],
    []
  )

  return (
    <Box sx={tabSpacingSx}>
      <Stack spacing={2.5}>
        <Paper elevation={0} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': {
                alignItems: 'center',
                justifyContent: 'center',
                textTransform: 'none',
                fontWeight: 600,
                minHeight: 48,
              },
            }}
          >
            {tabItems.map((tab) => (
              <Tab key={tab.value} label={tab.label} value={tab.value} />
            ))}
          </Tabs>
        </Paper>

        {activeTab === 'supportSale' && <SupportSale />}
        {activeTab === 'supportJapan' && <SupportJapan />}
        {activeTab === 'simReturn' && <SimReturn />}
        {activeTab === 'simHandling' && <SimHandling />}
      </Stack>
    </Box>
  )
}

export default Support
