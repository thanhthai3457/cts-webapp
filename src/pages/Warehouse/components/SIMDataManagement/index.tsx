import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Box, Grid, Paper, Stack, Tab, Tabs, Typography, Badge, CircularProgress } from '@mui/material'
import {
  Package,
  ToggleLeft,
  CheckCircle,
  RefreshCw,
  XCircle,
  Unlock,
  Scissors,
} from 'lucide-react'
import { SIMStats, SIM_STATUS, SIMStatus } from '@/types/sim'
import { getSimCount } from '@/api/sim'
import SIMData from './SIMData'
import theme from '@/styles/theme'
import SimFilters from './SimFilters'

interface StatCardProps {
  title: string
  count: number
  icon: React.ReactNode
  color: string
  bgColor: string
}

const StatCard: React.FC<StatCardProps> = ({ title, count, icon, color, bgColor }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 2,
        border: '1px solid #e5e7eb',
        transition: 'all 0.2s',
        height: '100%',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        },
      }}
    >
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {React.cloneElement(icon as React.ReactElement, { size: 24, color })}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" sx={{ color: '#6b7280', mb: 0.5 }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#111827' }}>
            {count.toLocaleString()}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  )
}

const SIMDataManagement: React.FC = () => {
  const { t } = useTranslation()
  const [stats, setStats] = useState<SIMStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<SIMStatus | 'ALL'>('ALL')

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const result = await getSimCount()
      setStats(result)
    } catch (error) {
      console.error('Error fetching SIM stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: t('warehouse.simStatus.stats.total'),
      count: stats ? Object.values(stats).reduce((sum, val) => sum + val, 0) : 0,
      icon: <Package />,
      color: '#7c3aed',
      bgColor: '#f3e8ff',
    },
    {
      title: t('warehouse.simStatus.stats.inStock'),
      count: stats?.IN_STOCK || 0,
      icon: <Package />,
      color: '#059669',
      bgColor: '#d1fae5',
    },
    {
      title: t('warehouse.simStatus.stats.notActivated'),
      count: stats?.NOT_ACTIVATED || 0,
      icon: <ToggleLeft />,
      color: '#f59e0b',
      bgColor: '#fef3c7',
    },
    {
      title: t('warehouse.simStatus.stats.active'),
      count: stats?.ACTIVE || 0,
      icon: <CheckCircle />,
      color: '#10b981',
      bgColor: '#d1fae5',
    },
    {
      title: t('warehouse.simStatus.stats.reissue'),
      count: stats?.REISSUE || 0,
      icon: <RefreshCw />,
      color: '#3b82f6',
      bgColor: '#dbeafe',
    },
    {
      title: t('warehouse.simStatus.stats.cancelled'),
      count: stats?.CANCELLED || 0,
      icon: <XCircle />,
      color: '#ef4444',
      bgColor: '#fee2e2',
    },
    {
      title: t('warehouse.simStatus.stats.unlocked'),
      count: stats?.UNLOCKED || 0,
      icon: <Unlock />,
      color: '#8b5cf6',
      bgColor: '#ede9fe',
    },
    {
      title: t('warehouse.simStatus.stats.cut'),
      count: stats?.CUT || 0,
      icon: <Scissors />,
      color: '#6b7280',
      bgColor: '#f3f4f6',
    },
    // {
    //   title: t('warehouse.simStatus.stats.returned'),
    //   count: stats?.RETURNED || 0,
    //   icon: <RotateCcw />,
    //   color: '#ec4899',
    //   bgColor: '#fce7f3',
    // },
  ]

  const tabs = [
    { label: t('warehouse.simStatus.tabs.all'), value: 'ALL' as const, count: stats ? Object.values(stats).reduce((sum, val) => sum + val, 0) : 0 },
    { label: t('warehouse.simStatus.tabs.inStock'), value: SIM_STATUS.IN_STOCK, count: stats?.IN_STOCK || 0 },
    { label: t('warehouse.simStatus.tabs.notActivated'), value: SIM_STATUS.NOT_ACTIVATED, count: stats?.NOT_ACTIVATED || 0 },
    { label: t('warehouse.simStatus.tabs.active'), value: SIM_STATUS.ACTIVE, count: stats?.ACTIVE || 0 },
    { label: t('warehouse.simStatus.tabs.reissue'), value: SIM_STATUS.REISSUE, count: stats?.REISSUE || 0 },
    { label: t('warehouse.simStatus.tabs.cancelled'), value: SIM_STATUS.CANCELLED, count: stats?.CANCELLED || 0 },
    { label: t('warehouse.simStatus.tabs.unlocked'), value: SIM_STATUS.UNLOCKED, count: stats?.UNLOCKED || 0 },
    { label: t('warehouse.simStatus.tabs.cut'), value: SIM_STATUS.CUT, count: stats?.CUT || 0 },
    // { label: t('warehouse.simStatus.tabs.returned'), value: SIM_STATUS.RETURNED, count: stats?.RETURNED || 0 },
  ]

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
        {t('warehouse.tabs.simStatus')}
      </Typography>

      <Stack spacing={3}>
        {loading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 4,
            }}
          >
            <CircularProgress />
          </Box>
        )}
        {/* Statistics Cards */}
        <Grid container spacing={2}>
          {statCards.map((card, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
              <StatCard {...card} />
            </Grid>
          ))}
        </Grid>

        {/* Tabs */}
        <Paper elevation={0} sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.875rem',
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
            {tabs.map((tab) => (
              <Tab
                key={tab.value}
                label={
                  <Badge
                    badgeContent={tab.count}
                    color="primary"
                    sx={{
                      '& .MuiBadge-badge': {
                        bgcolor: activeTab === tab.value ? theme.palette.primary.main : theme.palette.grey[400],
                      },
                    }}
                  >
                    {tab.label}
                  </Badge>
                }
                value={tab.value}
              />
            ))}
          </Tabs>
        </Paper>

        <SimFilters />

        {/* Data Table */}
        <SIMData status={activeTab === 'ALL' ? undefined : activeTab} />
      </Stack>
    </Box>
  )
}

export default SIMDataManagement
