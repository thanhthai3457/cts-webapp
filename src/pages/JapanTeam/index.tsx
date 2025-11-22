import { useState } from 'react'
import { Tabs, Tab, Box } from '@mui/material'
import { OrderManagement } from './components/OrderManagement'
import { JapanSimReturn } from './components/JapanSimReturn'
import { JapanSimHandling } from './components/JapanSimHandling'

const JapanTeam = () => {
  const [activeTab, setActiveTab] = useState(0)

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  return (
    <main className="px-8 py-4">
      <div className="bg-white rounded-lg shadow">
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="Japan Team Tabs">
            <Tab label="Quản lý đơn hàng" />
            <Tab label="Báo trả SIM" />
            <Tab label="Xử lý SIM" />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {activeTab === 0 && <OrderManagement />}
          {activeTab === 1 && <JapanSimReturn />}
          {activeTab === 2 && <JapanSimHandling />}
        </Box>
      </div>
    </main>
  )
}

export default JapanTeam
