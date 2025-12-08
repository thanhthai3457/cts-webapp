import { useMemo, useState } from "react";
import {
  Box,
  Paper,
  Tabs,
  Tab,
  Stack,
  Typography,
  Divider,
  Chip,
} from "@mui/material";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { useBillingChargesQuery } from "@/api/billing/queries";
import FeeCollectionListTab from "./components/FeeCollectionListTab";
import FeeCollectionFailedTab from "./components/FeeCollectionFailedTab";
import SmartpitIdTab from "./components/smartpit_id";
import SmartpitCodeTab from "./components/smartpitCode";
import CallFeeTab from "./components/callFee";

const monthOptions = [3, 6, 9, 12];
const DEFAULT_LIMIT = 10;

const buildMonthLabels = (count: number) => {
  const monthsBefore = Math.floor((count - 1) / 2);
  // const monthsAfter = count - monthsBefore - 1;
  const current = dayjs();
  const start = current.subtract(monthsBefore, "month");

  return Array.from({ length: count }, (_, index) =>
    start.add(index, "month").format("MM-YYYY")
  );
};

const FeeCollection = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<
    "list" | "failed" | "smartpitId" | "smartpitCode" | "callFee"
  >("list");
  const [monthRange, setMonthRange] = useState<number>(6);
  const [page, setPage] = useState<number>(1);
  const { data, isLoading, isFetching, isError, refetch } = useBillingChargesQuery({
    page,
    limit: DEFAULT_LIMIT,
    rangeOfMonth: monthRange,
  });

  const customers = data?.data ?? [];
  const pagination = data?.pagination ?? {
    page: 1,
    limit: DEFAULT_LIMIT,
    total: 0,
    totalPages: 0,
  };

  const monthLabels = useMemo(
    () => buildMonthLabels(monthRange),
    [monthRange]
  );

  const handleMonthChange = (value: number) => {
    setMonthRange(value);
    setPage(1);
  };

  return (
    <Box
      sx={{
        px: { xs: 2, md: 4 },
        py: { xs: 2 },
        bgcolor: "#f5f5f7",
        minHeight: "100%",
      }}
    >
      <Stack spacing={2.5}>
        <Paper elevation={0} sx={{ borderRadius: 2 }}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ p: { xs: 2, md: 3 }, pb: 1.5 }}
          >
            <Stack spacing={0.5}>
              <Typography variant="h5" fontWeight={700}>
                {t("feeCollection.title")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("feeCollection.subtitle")}
              </Typography>
            </Stack>
            <Chip
              label={t("feeCollection.monthLabel", { value: monthRange })}
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          </Stack>
          <Divider />
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            sx={{
              px: { xs: 2, md: 3 },
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                minHeight: 48,
              },
            }}
          >
            <Tab label={t("feeCollection.tabs.list")} value="list" />
            <Tab label={t("feeCollection.tabs.failed")} value="failed" />
            <Tab label="SMARTPIT ID" value="smartpitId" />
            <Tab label="SMARTPIT CODE" value="smartpitCode" />
            <Tab label="CALL FEE" value="callFee" />
          </Tabs>
          <Divider />
          {activeTab === "list" && (
            <Box sx={{ p: { xs: 2, md: 3 } }}>
              <FeeCollectionListTab
                monthRange={monthRange}
                monthLabels={monthLabels}
                monthOptions={monthOptions}
                onMonthChange={handleMonthChange}
                pagination={pagination}
                page={page}
                onPageChange={setPage}
                onRefresh={() => refetch()}
                isError={isError}
                isLoading={isLoading}
                isFetching={isFetching}
                customers={customers}
              />
            </Box>
          )}
          {activeTab === "failed" && (
            <FeeCollectionFailedTab
              text={t("feeCollection.tabs.failedPlaceholder")}
            />
          )}
          {activeTab === "smartpitId" && (
            <Box sx={{ p: { xs: 2, md: 3 } }}>
              <SmartpitIdTab />
            </Box>
          )}
          {activeTab === "smartpitCode" && (
            <Box sx={{ p: { xs: 2, md: 3 } }}>
              <SmartpitCodeTab />
            </Box>
          )}
          {activeTab === "callFee" && (
            <Box sx={{ p: { xs: 2, md: 3 } }}>
              <CallFeeTab />
            </Box>
          )}
        </Paper>
      </Stack>
    </Box>
  );
};

export default FeeCollection;
