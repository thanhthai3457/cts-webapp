import { useState } from "react";
import { Tabs, Tab, Box, Paper } from "@mui/material";
import { JapanOrdersGrid } from "./JapanOrdersGrid";

type OrderData = {
  orders: any[];
  total: number;
  page: number;
  limit: number;
};

type OrderSectionTabsProps = {
  pendingData?: OrderData;
  providedData?: OrderData;
  expiredData?: OrderData;
  pendingLoading?: boolean;
  providedLoading?: boolean;
  expiredLoading?: boolean;
  onPendingPageChange: (page: number) => void;
  onProvidedPageChange: (page: number) => void;
  onExpiredPageChange: (page: number) => void;
};

export const OrderSectionTabs = ({
  pendingData,
  providedData,
  expiredData,
  pendingLoading,
  providedLoading,
  expiredLoading,
}: OrderSectionTabsProps) => {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Paper>
      <Tabs
        value={activeTab}
        onChange={(_event, value) => setActiveTab(value)}
        aria-label="Japan order tabs"
        sx={{ mb: 2 }}
      >
        <Tab label={`Chưa có hàng (${pendingData?.total || 0})`} />
        <Tab label={`Đã gửi (${providedData?.total || 0})`} />
        <Tab label={`Hết hạn (${expiredData?.total || 0})`} />
      </Tabs>

      <Box hidden={activeTab !== 0}>
        {activeTab === 0 && (
          <JapanOrdersGrid
            orders={pendingData?.orders || []}
            loading={pendingLoading}
            currentStatus="PENDING"
          />
        )}
      </Box>

      <Box hidden={activeTab !== 1}>
        {activeTab === 1 && (
          <JapanOrdersGrid
            orders={providedData?.orders || []}
            loading={providedLoading}
            currentStatus="PROVIDED"
          />
        )}
      </Box>

      <Box hidden={activeTab !== 2}>
        {activeTab === 2 && (
          <JapanOrdersGrid
            orders={expiredData?.orders || []}
            loading={expiredLoading}
            currentStatus="EXPIRED"
          />
        )}
      </Box>
    </Paper>
  );
};
