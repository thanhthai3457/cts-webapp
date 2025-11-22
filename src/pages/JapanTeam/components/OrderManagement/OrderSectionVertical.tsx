import { ChevronDown } from 'lucide-react'
import { Box, Paper, Typography } from '@mui/material'
import { JapanOrdersGrid } from './JapanOrdersGrid'

type OrderData = {
  orders: any[];
  total: number;
  page: number;
  limit: number;
};

interface OrderSectionVerticalProps {
  pendingData?: OrderData;
  providedData?: OrderData;
  expiredData?: OrderData;
  pendingLoading?: boolean;
  providedLoading?: boolean;
  expiredLoading?: boolean;
  onPendingPageChange: (page: number) => void;
  onProvidedPageChange: (page: number) => void;
  onExpiredPageChange: (page: number) => void;
}

const scrollToSection = (sectionId: string) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export const OrderSectionVertical = ({
  pendingData,
  providedData,
  expiredData,
  pendingLoading,
  providedLoading,
  expiredLoading,
}: OrderSectionVerticalProps) => {
  return (
    <div>
      {/* Scroll Navigation Buttons */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-4 flex gap-3 justify-center">
        <button
          type="button"
          onClick={() => scrollToSection('pending-section')}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors shadow-sm"
        >
          <span className="font-medium">Chưa có hàng ({pendingData?.total || 0})</span>
          <ChevronDown size={18} />
        </button>

        <button
          type="button"
          onClick={() => scrollToSection('sent-section')}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors shadow-sm"
        >
          <span className="font-medium">Đã gửi ({providedData?.total || 0})</span>
          <ChevronDown size={18} />
        </button>

        <button
          type="button"
          onClick={() => scrollToSection('expired-section')}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-sm"
        >
          <span className="font-medium">Hết hạn ({expiredData?.total || 0})</span>
          <ChevronDown size={18} />
        </button>
      </div>

      {/* Chưa có hàng Section */}
      <Paper
        id="pending-section"
        sx={{
          mb: 3,
          border: "1px solid",
          borderColor: "#FACC15",
          borderRadius: 2,
          overflow: "hidden",
          scrollMarginTop: '16px',
        }}
      >
        <Box
          sx={{
            bgcolor: "#FEF9C3",
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography fontWeight={600} color="#854D0E">
            Chưa có hàng
          </Typography>
          <Typography fontWeight={600} color="#854D0E">
            {pendingData?.total || 0} đơn
          </Typography>
        </Box>
        <Box sx={{ bgcolor: "white", p: 2 }}>
          <JapanOrdersGrid
            orders={pendingData?.orders || []}
            loading={pendingLoading}
            currentStatus="PENDING"
          />
        </Box>
      </Paper>

      {/* Đã gửi Section */}
      <Paper
        id="sent-section"
        sx={{
          mb: 3,
          border: "1px solid",
          borderColor: "#10B981",
          borderRadius: 2,
          overflow: "hidden",
          scrollMarginTop: '16px',
        }}
      >
        <Box
          sx={{
            bgcolor: "#D1FAE5",
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography fontWeight={600} color="#065F46">
            Đã gửi
          </Typography>
          <Typography fontWeight={600} color="#065F46">
            {providedData?.total || 0} đơn
          </Typography>
        </Box>
        <Box sx={{ bgcolor: "white", p: 2 }}>
          <JapanOrdersGrid
            orders={providedData?.orders || []}
            loading={providedLoading}
            currentStatus="PROVIDED"
          />
        </Box>
      </Paper>

      {/* Hết hạn Section */}
      <Paper
        id="expired-section"
        sx={{
          mb: 3,
          border: "1px solid",
          borderColor: "#EF4444",
          borderRadius: 2,
          overflow: "hidden",
          scrollMarginTop: '16px',
        }}
      >
        <Box
          sx={{
            bgcolor: "#FEE2E2",
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography fontWeight={600} color="#991B1B">
            Hết hạn
          </Typography>
          <Typography fontWeight={600} color="#991B1B">
            {expiredData?.total || 0} đơn
          </Typography>
        </Box>
        <Box sx={{ bgcolor: "white", p: 2 }}>
          <JapanOrdersGrid
            orders={expiredData?.orders || []}
            loading={expiredLoading}
            currentStatus="EXPIRED"
          />
        </Box>
      </Paper>

    </div>
  )
}
