import { Fragment, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Collapse,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { RefreshCw, ChevronDown, ChevronRight } from "lucide-react";
import { formatCurrency } from "@/utils/formatCurrency";
import { useTranslation } from "react-i18next";
import { useLanguageStore } from "@/store/useLanguageStore";
import { CALL_OPTION_PLANS, DATA_PRODUCT, DATA_SIM_V2 } from "@/store/feDatabase";
import type {
  BillingCharge,
  BillingChargeDraftOrder,
  BillingChargeOrder,
  BillingChargeSummary,
} from "@/api/billing";

const cellBorderSx = { borderRight: 1, borderColor: "divider" as const };

type FeeCollectionListTabProps = {
  monthRange: number;
  monthLabels: string[];
  monthOptions: number[];
  onMonthChange: (value: number) => void;
  isError: boolean;
  isLoading: boolean;
  isFetching: boolean;
  customers: BillingCharge[];
  pagination: { page: number; limit: number; total: number; totalPages?: number };
  page: number;
  onPageChange: (value: number) => void;
  onRefresh: () => void;
};

const FeeCollectionListTab = ({
  monthRange,
  monthLabels,
  monthOptions,
  onMonthChange,
  isError,
  isLoading,
  isFetching,
  customers,
  pagination,
  page,
  onPageChange,
  onRefresh,
}: FeeCollectionListTabProps) => {
  const { t } = useTranslation();
  const { language } = useLanguageStore();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const productMap = DATA_PRODUCT.reduce<Record<string, string>>((map, pkg) => {
    map[pkg._id] = pkg.name;
    return map;
  }, {});

  const simPlanMap = DATA_SIM_V2.reduce<Record<string, string>>((map, plan: any) => {
    const label =
      language === "jp"
        ? plan.supportDisplay 
        : plan.saleDisplay ?? plan.value ?? plan._id;
    map[plan._id] = label;
    return map;
  }, {});

  const callOptionMap = CALL_OPTION_PLANS.reduce<Record<string, string>>(
    (map, option: any) => {
      const label =
        language === "en"
          ? option.saleEnDisplay
          : language === "jp"
          ? option.supportDisplay
          : option.saleViDisplay;
      map[option._id] = label ?? option._id;
      return map;
    },
    {}
  );

  const toggleExpand = (customerId: string) => {
    setExpandedIds((prev) => ({ ...prev, [customerId]: !prev[customerId] }));
  };

  const renderBillingCells = (billings: Record<string, BillingChargeSummary>) =>
    monthLabels.map((label) => {
      const summary = billings?.[label] ?? { totalMTrans: 0, collected: 0, debt: 0 };
      return (
        <Fragment key={label}>
          <TableCell align="center" sx={{ fontWeight: 500, ...cellBorderSx }}>
            {formatCurrency(summary.totalMTrans)}
          </TableCell>
          <TableCell align="center" sx={{ color: "success.main", fontWeight: 600, ...cellBorderSx }}>
            {formatCurrency(summary.collected)}
          </TableCell>
          <TableCell
            align="center"
            sx={{
              fontWeight: 600,
              color: summary.debt > 0 ? "error.main" : "success.main",
              ...cellBorderSx,
            }}
          >
            {formatCurrency(summary.debt)}
          </TableCell>
        </Fragment>
      );
    });

  const renderOrdersTable = (orders: BillingChargeOrder[] = []) => {
    if (!orders.length) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
          {t("feeCollection.emptyOrder", { defaultValue: "Không có đơn hàng" })}
        </Typography>
      );
    }

    return (
      <Table size="small" sx={{ border: 1, borderColor: "divider", borderRadius: 1 }}>
        <TableHead>
          <TableRow sx={{ "& th": { backgroundColor: "grey.50", fontWeight: 700 } }}>
            <TableCell>{t("feeCollection.columns.orderCode", { defaultValue: "Mã đơn hàng" })}</TableCell>
            <TableCell>{t("feeCollection.columns.trackingNumber", { defaultValue: "Mã vận đơn" })}</TableCell>
            <TableCell align="right">
              {t("feeCollection.columns.monthlyFee", { defaultValue: "Giá cước tháng" })}
            </TableCell>
            <TableCell>{t("feeCollection.columns.productType", { defaultValue: "Loại sản phẩm" })}</TableCell>
            <TableCell>{t("feeCollection.columns.promotionCode", { defaultValue: "Mã khuyến mãi" })}</TableCell>
            <TableCell>
              {t("feeCollection.columns.registrationType", { defaultValue: "Hình thức đăng ký" })}
            </TableCell>
            <TableCell>{t("feeCollection.columns.productPackage", { defaultValue: "Gói" })}</TableCell>
            <TableCell>{t("feeCollection.columns.simPlan", { defaultValue: "Gói data" })}</TableCell>
            <TableCell>{t("feeCollection.columns.callOption", { defaultValue: "Tùy chọn gọi" })}</TableCell>
            <TableCell>{t("feeCollection.columns.iccid", { defaultValue: "ICCID" })}</TableCell>
            <TableCell>{t("feeCollection.columns.imei", { defaultValue: "IMEI" })}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order._id}>
              <TableCell>{order.orderCode}</TableCell>
              <TableCell>{order.trackingNumber || "-"}</TableCell>
              <TableCell align="right">{formatCurrency(order.monthlyFee)}</TableCell>
              <TableCell>{order.productType || "-"}</TableCell>
              <TableCell>{order.promotionCode || "-"}</TableCell>
              <TableCell>{order.registrationType || "-"}</TableCell>
              <TableCell>{productMap[order.productPackageId ?? ""] ?? order.productPackageId ?? "-"}</TableCell>
              <TableCell>{simPlanMap[order.simDcmPlanId ?? ""] ?? order.simDcmPlanId ?? "-"}</TableCell>
              <TableCell>{callOptionMap[order.callOptionId ?? ""] ?? order.callOptionId ?? "-"}</TableCell>
              <TableCell>{order.iccid || "-"}</TableCell>
              <TableCell>{order.imei || "-"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  const renderDraftOrders = (draftOrders: BillingChargeDraftOrder[]) => {
    if (!draftOrders?.length) {
      return (
        <Typography variant="body2" color="text.secondary">
          {t("feeCollection.emptyDraft", { defaultValue: "Không có draft order" })}
        </Typography>
      );
    }

    return draftOrders.map((draft) => (
      <Paper key={draft._id} variant="outlined" sx={{ p: 2, mb: 2, borderRadius: 2 }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          {t("feeCollection.draftOrderDate", { defaultValue: "Đơn hàng ngày" })}{" "}
          {draft.createdAt ? dayjs(draft.createdAt).format("DD/MM/YYYY HH:mm:ss") : "---"}
        </Typography>

        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.labels.saleName", { defaultValue: "Người lên đơn" })}
            </Typography>
            <Typography fontWeight={600}>{draft.sale?.name || draft.saleId || "-"}</Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.labels.affiliate", { defaultValue: "Mã Affiliate" })}
            </Typography>
            <Typography fontWeight={600}>{draft.affiliateNumber || "-"}</Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.labels.customerContact", { defaultValue: "Thông tin khách hàng" })}
            </Typography>
            <Typography fontWeight={600}>{draft.customerContactInformation || "-"}</Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.labels.postalCode", { defaultValue: "Mã bưu chính" })}
            </Typography>
            <Typography fontWeight={600}>{draft.mbd || draft.mdb || "-"}</Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.labels.smartpit", { defaultValue: "Smartpit Code" })}
            </Typography>
            <Typography fontWeight={600}>{draft.smartpitCode || "-"}</Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.labels.receiveDate", { defaultValue: "Ngày nhận" })}
            </Typography>
            <Typography fontWeight={600}>
              {draft.receiveDate ? dayjs(draft.receiveDate).format("DD/MM/YYYY") : "-"}
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.labels.notice", { defaultValue: "Ghi chú đơn tổng" })}
            </Typography>
            <Typography fontWeight={600}>{draft.notice || "-"}</Typography>
          </Grid>
        </Grid>

        {renderOrdersTable(draft.orders)}
      </Paper>
    ));
  };

  const renderTableRows = () => {
    if (!customers.length) {
      return (
        <TableRow>
          <TableCell
            colSpan={4 + monthLabels.length * 3 + 1}
            align="center"
            sx={cellBorderSx}
          >
            <Typography variant="body2" color="text.secondary">
              {t("feeCollection.empty")}
            </Typography>
          </TableCell>
        </TableRow>
      );
    }

    return customers.map((customerWrapper) => {
      const customerId =
        customerWrapper.customer?.customerCode ??
        customerWrapper.customer?._id ??
        Math.random().toString();
      const isExpanded = expandedIds[customerId];
      return (
        <Fragment key={customerId}>
          <TableRow>
            <TableCell sx={{ ...cellBorderSx, width: 48 }}>
              <IconButton size="small" onClick={() => toggleExpand(customerId)}>
                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              </IconButton>
            </TableCell>
            <TableCell sx={{ minWidth: 140, fontWeight: 600, ...cellBorderSx }}>
              {customerWrapper.customer.customerCode}
            </TableCell>
            <TableCell sx={{ minWidth: 160, fontWeight: 600, ...cellBorderSx }}>
              {customerWrapper.customer.customerName}
            </TableCell>
            <TableCell sx={{ minWidth: 200, ...cellBorderSx }}>
              {customerWrapper.customer.address || "-"}
            </TableCell>
            <TableCell sx={{ minWidth: 140, ...cellBorderSx }}>
              {customerWrapper.customer.phoneNumber || "-"}
            </TableCell>
            {renderBillingCells(customerWrapper.billings)}
          </TableRow>
          <TableRow>
            <TableCell
              colSpan={4 + monthLabels.length * 3 + 1}
              sx={{ p: 0, border: 0, backgroundColor: "grey.50" }}
            >
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Box sx={{ p: 2 }}>
                  {renderDraftOrders(customerWrapper.draftOrders)}
                </Box>
              </Collapse>
            </TableCell>
          </TableRow>
        </Fragment>
      );
    });
  };

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ xs: "flex-start", md: "center" }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel id="month-range-select">
              {t("feeCollection.filters.monthRange")}
            </InputLabel>
            <Select
              labelId="month-range-select"
              value={monthRange}
              label={t("feeCollection.filters.monthRange")}
              onChange={(event) => onMonthChange(Number(event.target.value))}
            >
              {monthOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={16} />}
            onClick={onRefresh}
            disabled={isFetching}
          >
            {t("feeCollection.actions.refresh")}
          </Button>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {t("feeCollection.helper")}
        </Typography>
      </Stack>

      {isError && (
        <Alert severity="error">
          {t("feeCollection.error")}
        </Alert>
      )}

      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ borderRadius: 2, position: "relative" }}
      >
        {isLoading && (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              position: "absolute",
              inset: 0,
              bgcolor: "rgba(255,255,255,0.75)",
              zIndex: 2,
            }}
          >
            <CircularProgress size={32} />
          </Stack>
        )}
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell
                rowSpan={2}
                sx={{
                  width: 48,
                  backgroundColor: "grey.50",
                  ...cellBorderSx,
                }}
              />
              <TableCell
                rowSpan={2}
                sx={{ minWidth: 140, backgroundColor: "grey.50", fontWeight: 700, ...cellBorderSx }}
              >
                {t("feeCollection.columns.customerCode", { defaultValue: "Mã khách hàng" })}
              </TableCell>
              <TableCell
                rowSpan={2}
                sx={{ minWidth: 160, backgroundColor: "grey.50", fontWeight: 700, ...cellBorderSx }}
              >
                {t("feeCollection.columns.customerName", { defaultValue: "Tên khách hàng" })}
              </TableCell>
              <TableCell
                rowSpan={2}
                sx={{ minWidth: 200, backgroundColor: "grey.50", fontWeight: 700, ...cellBorderSx }}
              >
                {t("feeCollection.columns.address", { defaultValue: "Địa chỉ" })}
              </TableCell>
              <TableCell
                rowSpan={2}
                sx={{ minWidth: 140, backgroundColor: "grey.50", fontWeight: 700, ...cellBorderSx }}
              >
                {t("feeCollection.columns.phoneNumber", { defaultValue: "SĐT" })}
              </TableCell>
              {monthLabels.map((label) => (
                <TableCell
                  key={label}
                  align="center"
                  colSpan={3}
                  sx={{ backgroundColor: "grey.100", fontWeight: 700, ...cellBorderSx }}
                >
                  {label}
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              {monthLabels.map((label) => (
                <Fragment key={`sub-${label}`}>
                  <TableCell align="center" sx={{ backgroundColor: "grey.50", ...cellBorderSx }}>
                    {t("feeCollection.columns.needCollect", { defaultValue: "Cần thu" })}
                  </TableCell>
                  <TableCell align="center" sx={{ backgroundColor: "grey.50", ...cellBorderSx }}>
                    {t("feeCollection.columns.collected", { defaultValue: "Đã thu" })}
                  </TableCell>
                  <TableCell align="center" sx={{ backgroundColor: "grey.50", ...cellBorderSx }}>
                    {t("feeCollection.columns.debt", { defaultValue: "Còn thiếu" })}
                  </TableCell>
                </Fragment>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>{renderTableRows()}</TableBody>
        </Table>
      </TableContainer>

      <Stack direction="row" justifyContent="flex-end">
        <Pagination
          count={pagination.totalPages || Math.ceil(pagination.total / pagination.limit) || 1}
          page={page}
          onChange={(_, value) => onPageChange(value)}
          color="primary"
        />
      </Stack>
    </Stack>
  );
};

export default FeeCollectionListTab;
