import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  CircularProgress,
  Grid
} from "@mui/material";
import { Wallet } from "lucide-react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { type Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "@/utils/formatCurrency";
import { useLanguageStore } from "@/store/useLanguageStore";
import { CALL_OPTION_PLANS, DATA_PRODUCT, DATA_SIM_V2 } from "@/store/feDatabase";
import type { BillingTimelineItem, CollectFeeOrder } from "@/api/billing";
import {
  useBillingOrdersQuery,
  useBillingChargesQuery,
  useOrderBillingMutation,
  useCollectFailedMutation,
} from "@/api/billing/queries";
import { Table } from "antd";
import theme from "@/styles/theme";
import { Modal } from "antd";

type BillingInfo = BillingTimelineItem & { billingDate?: number; totalMTranAmount?: number };

type BillingOrderRow = CollectFeeOrder & {
  id: string;
  billingInfo?: BillingInfo;
};

const DEFAULT_LIMIT = 10;

const SaleCollectionContent = () => {
  const { t } = useTranslation();
  const { language } = useLanguageStore();

  const [billingDate, setBillingDate] = useState<Dayjs | null>(dayjs());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_LIMIT);
  const [selectedOrder, setSelectedOrder] = useState<CollectFeeOrder | null>(null);
  const [amountInput, setAmountInput] = useState("");
  const [amountValue, setAmountValue] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [collectFailReason, setCollectFailReason] = useState("");

  const normalizedBillingDate = (billingDate ?? dayjs()).startOf("month");
  const billingDateParam = normalizedBillingDate.format("YYYY-MM-DD");
  const billingMonthLabel = normalizedBillingDate.format("MM/YYYY");
  const billingDateValue = normalizedBillingDate.valueOf();
  const hasAmount = amountValue !== null && amountInput.trim() !== "";
  const billingChargesRange = 1;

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

  const { data, isLoading, isFetching, refetch } = useBillingOrdersQuery({
    billingDate: billingDateParam,
    page,
    limit: pageSize,
  });

  const {
    data: billingChargesData,
    isLoading: isBillingChargesLoading,
    isFetching: isBillingChargesFetching,
  } = useBillingChargesQuery({
    rangeOfMonth: billingChargesRange,
    page,
    limit: pageSize,
  });

  const orders = data?.data ?? [];
  const pagination = data?.pagination ?? { page: 1, limit: DEFAULT_LIMIT, total: 0, totalPages: 0 };

  const getBillingInfo = (order: CollectFeeOrder): BillingInfo | undefined => {
    const billingData = (order as unknown as { billing?: any }).billing;
    if (Array.isArray(billingData)) return billingData[0];
    if (billingData && typeof billingData === "object") return billingData as BillingInfo;
    return undefined;
  };

  const tableRows: BillingOrderRow[] = useMemo(
    () =>
      orders.map((order) => ({
        ...order,
        id: order._id ?? order.orderCode,
        billingInfo: getBillingInfo(order),
      })),
    [orders]
  );

  const mutation = useOrderBillingMutation({
    onSuccess: () => {
      setFeedback({
        type: "success",
        message: t("saleCollection.collectSuccess", { defaultValue: "Thu cước thành công." }),
      });
      refetch();
    },
    onError: () => {
      setFeedback({
        type: "error",
        message: t("saleCollection.collectError", { defaultValue: "Thu cước thất bại. Vui lòng thử lại." }),
      });
    },
  });

  const collectFailedMutation = useCollectFailedMutation({
    onSuccess: () => {
      setFeedback({
        type: "success",
        message: t("saleCollection.collectFailedSuccess", {
          defaultValue: "Đã đánh dấu thu không thành công.",
        }),
      });
      refetch();
    },
    onError: (error: any) => {
      const message =
        error?.message ||
        t("saleCollection.collectFailedError", {
          defaultValue: "Đánh dấu thu không thành công thất bại. Vui lòng thử lại.",
        });
      setFeedback({
        type: "error",
        message,
      });
    },
  });

  useEffect(() => {
    setSelectedOrder(null);
    setAmountInput("");
    setAmountValue(null);
  }, [billingDateParam]);

  useEffect(() => {
    if (billingChargesData) {
      console.log("billing charges response", billingChargesData);
    }
  }, [billingChargesData]);

  useEffect(() => {
    if (!selectedOrder) return;
    const billingInfo = getBillingInfo(selectedOrder);
    const monthly = selectedOrder.sim?.monthlyPrice ?? billingInfo?.monthlyPrice ?? null;
    if (billingInfo?.debt !== undefined) {
      setAmountValue(billingInfo.debt);
    } else if (monthly !== null) {
      setAmountValue(monthly);
    } else {
      setAmountInput("");
      setAmountValue(null);
    }
  }, [selectedOrder]);

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value.replace(/[^\d]/g, "");
    if (!raw) {
      setAmountInput("");
      setAmountValue(null);
      return;
    }
    const numeric = Number(raw);
    setAmountValue(numeric);
    setAmountInput(formatCurrency(numeric));
  };

  const handleRowClick = (dataIndex: number) => {
    const order = orders[dataIndex];
    setSelectedOrder(order ?? null);
    setFeedback(null);
  };

  const handleCollectFee = () => {
    if (!selectedOrder || !hasAmount || !amountValue) return;
    const orderId = selectedOrder._id ?? selectedOrder.draftId ?? "";
    const simId = selectedOrder.simId ?? selectedOrder.sim?._id ?? "";
    if (!orderId || !simId) {
      setFeedback({
        type: "error",
        message: "Thiếu thông tin order hoặc SIM để thu cước.",
      });
      return;
    }
    mutation.mutate({
      orderId,
      simId,
      billingDate: billingDateParam,
      amount: amountValue,
    });
  };

  const handleCollectFailed = () => {
    const reason = collectFailReason.trim();
    if (!selectedOrder) return;
    const orderId = selectedOrder._id ?? selectedOrder.draftId ?? "";
    if (!orderId) {
      setFeedback({
        type: "error",
        message: t("saleCollection.collectFailedMissingOrder", {
          defaultValue: "Thiếu thông tin order để đánh dấu thu không thành công.",
        }),
      });
      return;
    }
    collectFailedMutation.mutate({ orderId, reason, billingDate: billingDateValue });
  };

  const confirmCollectFee = () => {
    if (!selectedOrder || !hasAmount || !amountValue) return;
    Modal.confirm({
      title: t("saleCollection.confirmCollectTitle", { defaultValue: "Xác nhận thu cước" }),
      content: t("saleCollection.confirmCollectContent", {
        defaultValue: "Bạn có muốn thu cước tháng {{month}} cho đơn hàng {{orderCode}}?",
        month: billingMonthLabel,
        orderCode: selectedOrder.orderCode,
      }),
      okText: t("saleCollection.confirmOk", { defaultValue: "OK" }),
      cancelText: t("saleCollection.confirmCancel", { defaultValue: "Hủy" }),
      onOk: handleCollectFee,
    });
  };

  const confirmCollectFailed = () => {
    if (!selectedOrder) return;
    Modal.confirm({
      title: t("saleCollection.confirmCollectFailedTitle", { defaultValue: "Đánh dấu thu không thành công" }),
      content: t("saleCollection.confirmCollectFailedContent", {
        defaultValue:
          "Bạn có muốn đánh dấu thu không thành công tháng {{month}} cho đơn hàng {{orderCode}} này?",
        month: billingMonthLabel,
        orderCode: selectedOrder.orderCode,
      }),
      okText: t("saleCollection.confirmOk", { defaultValue: "OK" }),
      cancelText: t("saleCollection.confirmCancel", { defaultValue: "Hủy" }),
      onOk: handleCollectFailed,
    });
  };

  const billingColumns = useMemo(
    () => [
      {
        title: t("feeCollection.columns.orderCode"),
        dataIndex: "orderCode",
        key: "orderCode",
        minWidth: 150,
      },
      {
        title: t("feeCollection.columns.saleName"),
        dataIndex: "saleName",
        key: "saleName",
        width: 160,
      },
      {
        title: t("feeCollection.columns.customerName"),
        dataIndex: "customerName",
        key: "customerName",
        width: 160,
      },
      {
        title: t("feeCollection.columns.productPackage"),
        dataIndex: "productPackage",
        key: "productPackage",
        width: 180,
      },
      {
        title: t("feeCollection.columns.simPlan"),
        dataIndex: "simPlan",
        key: "simPlan",
        width: 140,
      },
      {
        title: t("feeCollection.columns.callOption"),
        dataIndex: "callOption",
        key: "callOption",
        width: 180,
      },
      {
        title: t("feeCollection.columns.orderNote"),
        dataIndex: "orderNote",
        key: "orderNote",
        width: 200,
      },
      {
        title: t("feeCollection.columns.sim"),
        dataIndex: "simPhoneNumber",
        key: "simPhoneNumber",
        width: 140,
      },
      {
        title: t("feeCollection.columns.iccid"),
        dataIndex: "iccid",
        key: "iccid",
        width: 150,
      },
      {
        title: t("feeCollection.columns.imei"),
        dataIndex: "imei",
        key: "imei",
        width: 150,
      },
      {
        title: t("feeCollection.columns.smartpit"),
        dataIndex: "smartpit",
        key: "smartpit",
        width: 160,
      },
      {
        title: t("saleCollection.monthlyPriceLabel", { defaultValue: "Cước tháng" }),
        width: 140,
        render: (_value: number | string, record: any) => {
          console.log('record', record)
          return formatCurrency(record.sim.monthlyPrice as number)
        },
      },
      {
        title: t("saleCollection.collectedLabel", { defaultValue: "Đã thu" }),
        dataIndex: "collected",
        key: "collected",
        width: 140,
        render: (value: number | string) => (
          <span style={{ color: theme.palette.success.main, fontWeight: 600 }}>
            {formatCurrency(value as number)}
          </span>
        ),
      },
      {
        title: t("saleCollection.debtLabel", { defaultValue: "Còn thiếu" }),
        dataIndex: "debt",
        key: "debt",
        width: 140,
        render: (value: number | string) => (
          <span style={{ color: theme.palette.error.main, fontWeight: 600 }}>
            {formatCurrency(value as number)}
          </span>
        ),
      },
    ],
    [t]
  );

  const renderDetailField = (label: string, value: string) => (
    <Stack spacing={0.25}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="subtitle2" fontWeight={600}>
        {value || "-"}
      </Typography>
    </Stack>
  );

  const selectedBilling = selectedOrder ? getBillingInfo(selectedOrder) : undefined;

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "flex-start", md: "center" }}
            justifyContent="space-between"
            spacing={2}
          >
            <Stack spacing={0.5}>
              <Typography variant="h6" fontWeight={700}>
                {t("saleCollection.title", { defaultValue: "Thu Cước" })}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("saleCollection.subtitle", {
                  defaultValue: "Chọn tháng cần thu và thực hiện thu cước cho từng đơn hàng.",
                })}
              </Typography>
            </Stack>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                views={["year", "month"]}
                label="Tháng thu cước"
                value={billingDate}
                onChange={(value) => {
                  setBillingDate(value);
                  setPage(1);
                }}
                slotProps={{
                  textField: {
                    size: "small",
                  },
                }}
              />
            </LocalizationProvider>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
              spacing={1}
            >
              <Typography variant="h6" fontWeight={700}>
                {t("saleCollection.zone2Title", { defaultValue: "Chi tiết & Thu cước" })}
              </Typography>
              {selectedOrder && (
                <Typography variant="body2" color="text.secondary">
                  {t("saleCollection.selectedLabel", { defaultValue: "Đang chọn" })}: {selectedOrder.orderCode}
                </Typography>
              )}
            </Stack>

            {feedback && (
              <Alert severity={feedback.type} onClose={() => setFeedback(null)}>
                {feedback.message}
              </Alert>
            )}

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 8 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    {renderDetailField(
                      t("saleCollection.orderCodeLabel", { defaultValue: "Mã đơn" }),
                      selectedOrder?.orderCode ?? ""
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    {renderDetailField(
                      t("saleCollection.simLabel", { defaultValue: "Số SIM" }),
                      selectedOrder?.sim?.phoneNumber ?? selectedOrder?.simPhoneNumber ?? ""
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    {renderDetailField(
                      t("saleCollection.iccidLabel", { defaultValue: "ICCID" }),
                      selectedOrder?.sim?.iccid ?? selectedOrder?.iccid ?? ""
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    {renderDetailField(
                      t("saleCollection.imeiLabel", { defaultValue: "IMEI" }),
                      selectedOrder?.sim?.imei ?? selectedOrder?.imei ?? ""
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    {renderDetailField(
                      t("saleCollection.activationDateLabel", { defaultValue: "Ngày kích hoạt" }),
                      selectedOrder?.activeDate ? dayjs(selectedOrder.activeDate).format("DD/MM/YYYY") : ""
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    {renderDetailField(
                      t("saleCollection.monthlyPriceLabel", { defaultValue: "Cước tháng (SIM)" }),
                      formatCurrency(selectedOrder?.sim?.monthlyPrice ?? selectedBilling?.monthlyPrice ?? 0)
                    )}
                  </Grid>
                </Grid>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <Stack spacing={2.5}>
                  <Stack spacing={1.5}>
                    <TextField
                      label={t("saleCollection.amountLabel", { defaultValue: "Số tiền thu" })}
                      value={amountInput}
                      onChange={handleAmountChange}
                      placeholder={t("saleCollection.amountPlaceholder", { defaultValue: "Nhập số tiền" })}
                      fullWidth
                      size="small"
                      InputProps={{
                        startAdornment: <InputAdornment position="start">₫</InputAdornment>,
                      }}
                      disabled={!selectedOrder || mutation.isPending}
                    />
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={
                        mutation.isPending ? <CircularProgress size={18} color="inherit" /> : <Wallet size={18} />
                      }
                      disabled={!selectedOrder || !hasAmount || mutation.isPending}
                      onClick={confirmCollectFee}
                    >
                      {t("saleCollection.collectButton", { defaultValue: "Thu cước" })}
                    </Button>
                  </Stack>
                  <Divider />
                  <Stack spacing={1.5}>
                    <TextField
                      label={t("saleCollection.collectFailedReasonLabel", { defaultValue: "Lý do thu không thành công" })}
                      value={collectFailReason}
                      onChange={(event) => setCollectFailReason(event.target.value)}
                      placeholder={t("saleCollection.collectFailedReasonPlaceholder", {
                        defaultValue: "Nhập lý do",
                      })}
                      fullWidth
                      size="small"
                      multiline
                      minRows={2}
                      disabled={!selectedOrder || collectFailedMutation.isPending}
                    />
                    <Button
                      variant="contained"
                      color="error"
                      disabled={!selectedOrder || collectFailedMutation.isPending}
                      onClick={confirmCollectFailed}
                    >
                      {t("saleCollection.collectFailedButton", { defaultValue: "Thu không thành công" })}
                    </Button>
                  </Stack>
                </Stack>
              </Grid>
            </Grid>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="h6" fontWeight={700}>
              {t("saleCollection.listTitle", { defaultValue: "Danh sách thu cước" })}
            </Typography>
            <Divider />
            <Stack spacing={1}>
              <Typography variant="subtitle2" fontWeight={700}>
                billings/charges data
              </Typography>
              <Box
                sx={{
                  bgcolor: theme.palette.grey[100],
                  borderRadius: 1,
                  p: 2,
                  maxHeight: 240,
                  overflow: "auto",
                }}
              >
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  rangeOfMonth: {billingChargesRange} | page:{" "}
                  {page} | limit: {pageSize}
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {isBillingChargesLoading || isBillingChargesFetching
                    ? "Loading billings/charges..."
                    : JSON.stringify(billingChargesData ?? {}, null, 2)}
                </Box>
              </Box>
            </Stack>
            <Box sx={{ width: "100%" }}>
              <Table
                rowKey={(record) => record.id}
                columns={billingColumns}
                dataSource={tableRows.map((row) => ({
                  ...row,
                  saleName: row.sale?.name ?? row.draftOrder?.sale?.name ?? "-",
                  customerName: row.customerName ?? "-",
                  productPackage: productMap[row.productPackageId ?? ""] ?? "-",
                  simPlan: simPlanMap[row.simDcmPlanId ?? ""] ?? "-",
                  callOption: callOptionMap[row.callOptionId ?? ""] ?? "-",
                  orderNote: row.notice ?? "-",
                  simPhoneNumber: row.simPhoneNumber ?? "-",
                  iccid: row.sim?.iccid ?? row.iccid ?? "-",
                  imei: row.sim?.imei ?? row.imei ?? "-",
                  smartpit: row.draftOrder?.smartpitCode ?? row.sim?.smartpitCode ?? "-",
                  monthlyPrice: row.sim.monthlyPrice ?? 0,
                  collected: row.billingInfo?.totalMTranAmount ?? 0,
                  debt: row.sim.monthlyPrice - (row.billingInfo?.totalMTranAmount || 0),
                }))}
                loading={isLoading || isFetching}
                pagination={{
                  current: page,
                  pageSize,
                  total: pagination.total,
                  showSizeChanger: true,
                  pageSizeOptions: [5, 10, 20],
                  onChange: (nextPage, nextSize) => {
                    setPage(nextPage);
                    setPageSize(nextSize ?? pageSize);
                  },
                }}
                onRow={(record) => ({
                  onClick: () => {
                    const index = tableRows.findIndex((row) => row.id === record.id);
                    handleRowClick(index);
                  },
                })}
                rowClassName={(record) =>
                  record.id === (selectedOrder?._id ?? selectedOrder?.orderCode) ? "ant-table-row-selected" : ""
                }
                scroll={{ x: '100%' }}
              />
            </Box>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default SaleCollectionContent;
