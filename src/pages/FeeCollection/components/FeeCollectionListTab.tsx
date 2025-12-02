import { Fragment, useMemo, useCallback } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  FormControl,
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
import { RefreshCw } from "lucide-react";
import type { CollectFeeOrder, BillingTimelineItem } from "@/api/billing";
import { formatCurrency } from "@/utils/formatCurrency";
import theme from "@/styles/theme";
import { useTranslation } from "react-i18next";
import { useLanguageStore } from "@/store/useLanguageStore";
import { CALL_OPTION_PLANS, DATA_PRODUCT, DATA_SIM_V2 } from "@/store/feDatabase";
import type { BaseColumn } from "../types";

const cellBorderSx = { borderRight: 1, borderColor: "divider" as const };

type FeeCollectionListTabProps = {
  monthRange: number;
  monthLabels: string[];
  monthOptions: number[];
  onMonthChange: (value: number) => void;
  isError: boolean;
  isLoading: boolean;
  isFetching: boolean;
  orders: CollectFeeOrder[];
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
  orders,
  pagination,
  page,
  onPageChange,
  onRefresh,
}: FeeCollectionListTabProps) => {
  const { t } = useTranslation();
  const { language } = useLanguageStore();

  const productMap = useMemo(() => {
    const map: Record<string, string> = {};
    DATA_PRODUCT.forEach((pkg) => {
      map[pkg._id] = pkg.name;
    });
    return map;
  }, []);

  const simPlanMap = useMemo(() => {
    const map: Record<string, string> = {};
    (DATA_SIM_V2 as unknown as any[]).forEach((plan: any) => {
      const label =
        language === "jp"
          ? plan.supportDisplay
          : plan.saleDisplay ?? plan.value ?? plan._id;
      map[plan._id] = label;
    });
    return map;
  }, [language]);

  const callOptionMap = useMemo(() => {
    const map: Record<string, string> = {};
    (CALL_OPTION_PLANS as unknown as any[]).forEach((option: any) => {
      const label =
        language === "en"
          ? option.saleEnDisplay
          : language === "jp"
          ? option.supportDisplay
          : option.saleViDisplay;
      map[option._id] = label ?? option._id;
    });
    return map;
  }, [language]);

  const baseColumns = useMemo(
    () =>
      [
        { key: "orderCode", label: t("feeCollection.columns.orderCode"), minWidth: 150 },
        { key: "saleName", label: t("feeCollection.columns.saleName"), minWidth: 150 },
        { key: "customerName", label: t("feeCollection.columns.customerName"), minWidth: 150 },
        { key: "productPackage", label: t("feeCollection.columns.productPackage"), minWidth: 160 },
        { key: "simPlan", label: t("feeCollection.columns.simPlan"), minWidth: 140 },
        { key: "callOption", label: t("feeCollection.columns.callOption"), minWidth: 180 },
        { key: "orderNote", label: t("feeCollection.columns.orderNote"), minWidth: 200 },
        { key: "sim", label: t("feeCollection.columns.sim"), minWidth: 140 },
        { key: "iccid", label: t("feeCollection.columns.iccid"), minWidth: 150 },
        { key: "imei", label: t("feeCollection.columns.imei"), minWidth: 150 },
        { key: "smartpit", label: t("feeCollection.columns.smartpit"), minWidth: 160 },
      ] as BaseColumn[],
    [t]
  );

  const renderBaseCell = useCallback(
    (order: CollectFeeOrder, columnKey: string) => {
      switch (columnKey) {
        case "orderCode":
          return order.orderCode;
        case "saleName":
          return order.draftOrder?.sale?.name ?? "-";
        case "customerName":
          return order.customerName ?? "-";
        case "productPackage":
          return productMap[order.productPackageId ?? ""] ?? "-";
        case "simPlan":
          return simPlanMap[order.simDcmPlanId ?? ""] ?? "-";
        case "callOption":
          return callOptionMap[order.callOptionId ?? ""] ?? "-";
        case "orderNote":
          return order.notice ?? "-";
        case "sim":
          return order.sim?.phoneNumber ?? order.simPhoneNumber ?? "-";
        case "iccid":
          return order.sim?.iccid ?? order.iccid ?? "-";
        case "imei":
          return order.sim?.imei ?? order.imei ?? "-";
        case "smartpit":
          return (
            order.draftOrder?.smartpitCode ??
            order.sim?.smartpitCode ??
            "-"
          );
        default:
          return "-";
      }
    },
    [callOptionMap, productMap, simPlanMap]
  );

  const renderTableRows = () => {
    if (!orders.length) {
      return (
        <TableRow>
          <TableCell
            colSpan={baseColumns.length + monthLabels.length * 3}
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

    return orders.map((order) => {
      const billingMap = (order.billing ?? []).reduce(
        (acc, item: BillingTimelineItem) => {
          if (item.label) acc[item.label] = item;
          if (item.time) acc[item.time] = item;
          return acc;
        },
        {} as Record<string, BillingTimelineItem>
      );

      return (
        <TableRow key={order._id ?? order.orderCode}>
          {baseColumns.map((column) => (
            <TableCell
              key={column.key}
              sx={{
                minWidth: column.minWidth,
                fontWeight: 400,
                textTransform: "none",
                ...cellBorderSx,
              }}
            >
              {renderBaseCell(order, column.key)}
            </TableCell>
          ))}
          {monthLabels.map((label) => {
            const monthData = billingMap[label];
            return (
              <Fragment key={`${order.orderCode}-${label}`}>
                <TableCell
                  align="center"
                  sx={{ fontWeight: 500, textTransform: "none", ...cellBorderSx }}
                >
                  {formatCurrency(monthData?.monthlyPrice)}
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ color: "success.main", fontWeight: 600, ...cellBorderSx }}
                >
                  {formatCurrency(monthData?.totalMTranAmount)}
                </TableCell>
                <TableCell
                  align="center"
                  sx={{
                    fontWeight: 600,
                    color: theme.warningColors.level3,
                    textTransform: "none",
                    ...cellBorderSx,
                  }}
                >
                  {formatCurrency(monthData?.debt)}
                </TableCell>
              </Fragment>
            );
          })}
        </TableRow>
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
              {baseColumns.map((column) => (
                <TableCell
                  key={column.key}
                  rowSpan={2}
                  sx={{
                    minWidth: column.minWidth,
                    backgroundColor: "grey.50",
                    fontWeight: 700,
                    ...cellBorderSx,
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
              {monthLabels.map((label) => (
                <TableCell
                  key={label}
                  align="center"
                  colSpan={3}
                  sx={{
                    backgroundColor: "grey.100",
                    fontWeight: 700,
                    ...cellBorderSx,
                  }}
                >
                  {label}
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              {monthLabels.map((label) => (
                <Fragment key={`sub-${label}`}>
                  <TableCell
                    align="center"
                    sx={{ backgroundColor: "grey.50", ...cellBorderSx }}
                  >
                    {t("feeCollection.columns.needCollect")}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ backgroundColor: "grey.50", ...cellBorderSx }}
                  >
                    {t("feeCollection.columns.collected")}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ backgroundColor: "grey.50", ...cellBorderSx }}
                  >
                    {t("feeCollection.columns.debt")}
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
