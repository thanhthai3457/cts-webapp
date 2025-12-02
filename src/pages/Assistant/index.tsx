import {
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
  Divider,
} from "@mui/material";
import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Notification } from "../../components/feedback/Notification";
import {
  checkAssistantOrderHistory,
  type AssistantSearchType,
} from "../../api/orders";
import { isApiError } from "../../api/core/errors";
import {
  DATA_SIM_V2,
  CALL_OPTION_PLANS,
  PRODUCT_TYPE_OPTIONS,
  DATA_PRODUCT,
  PROMOTION_CODE_OPTIONS,
  REGISTRATION_TYPE_OPTIONS,
} from "@/store/feDatabase";
import { useLanguageStore } from "../../store/useLanguageStore";
import { formatCurrency } from "@/utils/formatCurrency";

type AssistantAuditChange = {
  from: unknown;
  to: unknown;
};

type AssistantAudit = {
  _id: string;
  actorName?: string;
  createdAt?: number;
  payload?: {
    changes?: Record<string, AssistantAuditChange>;
    from?: Record<string, unknown>;
    to?: Record<string, unknown>;
    amount?: number;
  };
  action?: string;
  description?: string;
};

type AssistantOrder = {
  orderCode?: string;
  customerName?: string;
  status?: string;
  productPackageId?: string;
  promotionCode?: string;
  simPhoneNumber?: string;
  trackingNumber?: string;
  updatedAt?: number;
};

type AssistantHistoryResult = {
  order?: AssistantOrder | null;
  audits?: AssistantAudit[];
};

const FieldTag = ({ children }: { children: ReactNode }) => (
  <Box
    component="span"
    sx={{
      display: "inline-block",
      px: 0.75,
      py: 0.25,
      borderRadius: 1,
      bgcolor: "grey.200",
      fontWeight: 600,
      fontSize: "0.85rem",
    }}
  >
    {children}
  </Box>
);

const ValueTag = ({
  children,
  variant,
}: {
  children: ReactNode;
  variant: "old" | "new";
}) => (
  <Box
    component="span"
    sx={{
      display: "inline-block",
      px: 0.75,
      py: 0.25,
      borderRadius: 1,
      fontWeight: 600,
      fontSize: "0.85rem",
      bgcolor:
        variant === "old" ? "rgba(248,113,113,0.18)" : "rgba(74,222,128,0.18)",
      color: variant === "old" ? "#b91c1c" : "#15803d",
    }}
  >
    {children}
  </Box>
);

const Assistant = () => {
  const [searchValue, setSearchValue] = useState("CTS-25-000002");
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "info",
  });
  const [audits, setAudits] = useState<AssistantAudit[]>([]);
  const [order, setOrder] = useState<AssistantOrder | null>(null);
  const language = useLanguageStore((state) => state.language);
  const { t } = useTranslation();

  const handleCloseNotification = () =>
    setNotification((prev) => ({ ...prev, open: false }));

  const handleSearch = async () => {
    const trimmed = searchValue.trim();
    if (!trimmed) {
      setNotification({
        open: true,
        severity: "error",
        message: t("assistant.search.validation"),
      });
      return;
    }

    try {
      setLoading(true);
      const result = await checkAssistantOrderHistory<AssistantHistoryResult>({
        searchValue: trimmed,
        searchType: "ORDER_CODE" satisfies AssistantSearchType,
      });
      console.log("[Assistant] check history result:", result);
      setAudits(result?.audits ?? []);
      setOrder(result?.order ?? null);
      setNotification({
        open: true,
        severity: "success",
        message: t("assistant.search.success"),
      });
    } catch (error) {
      const message = isApiError(error)
        ? error.message || t("assistant.search.error")
        : error instanceof Error
        ? error.message
        : t("assistant.search.error");
      setNotification({
        open: true,
        severity: "error",
        message,
      });
    } finally {
      setLoading(false);
    }
  };

  const registrationTypeMap = useMemo(() => {
    const map: Record<string, string> = {};
    REGISTRATION_TYPE_OPTIONS.forEach((option) => {
      map[option.value] = t(option.labelKey);
    });
    return map;
  }, [t]);

  const productTypeMap = useMemo(() => {
    const map: Record<string, string> = {};
    PRODUCT_TYPE_OPTIONS.forEach((option) => {
      map[option.value] = t(option.labelKey);
    });
    return map;
  }, [t]);

  const promotionCodeMap = useMemo(() => {
    const map: Record<string, string> = {};
    PROMOTION_CODE_OPTIONS.forEach((option) => {
      map[option.value] = t(option.labelKey);
    });
    return map;
  }, [t]);

  const packageNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    DATA_PRODUCT.forEach((pkg) => {
      map[pkg._id] = pkg.name;
    });
    return map;
  }, []);

  const simPlanMap = useMemo(() => {
    const map: Record<string, string> = {};
    (DATA_SIM_V2 as unknown as any[]).forEach((plan: any) => {
      map[plan._id] = plan.supportDisplay ?? plan.saleDisplay ?? plan._id;
    });
    return map;
  }, []);

  const callOptionMap = useMemo(() => {
    const map: Record<string, string> = {};
    (CALL_OPTION_PLANS as unknown as any[]).forEach((plan: any) => {
      map[plan._id] = plan.supportDisplay ?? plan.saleViDisplay ?? plan._id;
    });
    return map;
  }, []);

  const fieldLabelMap = useMemo(
    () => ({
      registrationType: t("supportSale.fields.registrationType"),
      productType: t("supportSale.fields.productType"),
      productPackageId: t("supportSale.fields.productPackage"),
      promotionCode: t("supportSale.fields.promotionCode"),
      simDcmPlanId: t("supportSale.fields.simDcmPlan"),
      callOptionId: t("supportSale.fields.callOption"),
      activeDate: t("supportSale.fields.activeDate"),
      simExpiration: t("supportSale.fields.simExpiryDate"),
      simPhoneNumber: t("supportSale.fields.expiredSimPhone"),
      notice: t("supportSale.fields.note"),
      workflowStep: t("assistant.fields.workflowStep"),
      trackingNumber: t("assistant.fields.trackingNumber"),
    }),
    [t]
  );

  const formatDate = useCallback(
    (value?: number) => {
      if (!value) return t("assistant.timeline.unknownTime");
      try {
        const locale =
          language === "jp"
            ? "ja-JP"
            : language === "en"
            ? "en-US"
            : "vi-VN";
        return new Intl.DateTimeFormat(locale, {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date(value));
      } catch (error) {
        return new Date(value).toLocaleString();
      }
    },
    [language, t]
  );

  const emptyValueLabel = t("assistant.timeline.emptyValue");

  const formatValue = useCallback(
    (field: string, value: unknown): string => {
      if (value === null || value === undefined) {
        return emptyValueLabel;
      }

      const stringValue = String(value);

      switch (field) {
        case "registrationType":
          return registrationTypeMap[stringValue] ?? stringValue;
        case "productType":
          return productTypeMap[stringValue] ?? stringValue;
        case "promotionCode":
          return promotionCodeMap[stringValue] ?? stringValue;
        case "productPackageId":
          return packageNameMap[stringValue] ?? stringValue;
        case "simDcmPlanId":
          return simPlanMap[stringValue] ?? stringValue;
        case "callOptionId":
          return callOptionMap[stringValue] ?? stringValue;
        case "activeDate":
        case "simExpiration":
          return formatDate(Number(value));
        default:
          if (Array.isArray(value)) {
            return value.length
              ? value.map((item) => String(item)).join(", ")
              : emptyValueLabel;
          }
          if (typeof value === "object") {
            try {
              return JSON.stringify(value);
            } catch {
              return String(value);
            }
          }
          if (typeof value === "number") {
            return new Intl.NumberFormat().format(value);
          }
          return stringValue;
      }
    },
    [
      callOptionMap,
      emptyValueLabel,
      formatDate,
      packageNameMap,
      productTypeMap,
      promotionCodeMap,
      registrationTypeMap,
      simPlanMap,
    ]
  );

  const orderSummaryRows = useMemo(() => {
    if (!order) return [];
    return [
      {
        label: t("assistant.orderSummary.customer"),
        value: order.customerName || emptyValueLabel,
      },
      {
        label: t("assistant.orderSummary.status"),
        value: order.status || emptyValueLabel,
      },
      {
        label: t("assistant.orderSummary.package"),
        value: formatValue("productPackageId", order.productPackageId),
      },
      {
        label: t("assistant.orderSummary.promotion"),
        value: formatValue("promotionCode", order.promotionCode),
      },
      {
        label: t("assistant.orderSummary.simPhone"),
        value: order.simPhoneNumber || emptyValueLabel,
      },
      {
        label: t("assistant.orderSummary.tracking"),
        value: order.trackingNumber || emptyValueLabel,
      },
      {
        label: t("assistant.orderSummary.updatedAt"),
        value: formatDate(order.updatedAt),
      },
    ];
  }, [order, t, emptyValueLabel, formatValue, formatDate]);

  const sortedAudits = useMemo(
    () =>
      [...audits].sort(
        (a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0)
      ),
    [audits]
  );

  type TimelineItem = {
    field: string;
    label: string;
    from?: unknown;
    to?: unknown;
    isBilling?: boolean;
  };

  const timelineEntries = useMemo(() => {
    return sortedAudits.map((audit, index) => {
      const isInitial = index === 0;
      const items: TimelineItem[] = [];
      const payload = audit.payload ?? {};

      if (audit.action === "order-billing-collected" && payload.amount !== undefined) {
        items.push({
          field: "billing",
          label: t("assistant.timeline.billingCollected", { defaultValue: "Thu cước" }),
          to: formatCurrency(payload.amount),
          isBilling: true,
        });
      }

      const from = payload.from ?? null;
      const to = payload.to ?? null;
      if (from || to) {
        const keys = Array.from(new Set([...Object.keys(from || {}), ...Object.keys(to || {})]));
        keys.forEach((key) => {
          items.push({
            field: key,
            label: (fieldLabelMap as Record<string, string>)[key] ?? key,
            from: (from as Record<string, unknown> | null)?.[key],
            to: (to as Record<string, unknown> | null)?.[key],
          });
        });
      }

      if (payload.changes) {
        Object.entries(payload.changes).forEach(([field, change]) => {
          const fromValue = (change as AssistantAuditChange).from;
          const toValue = (change as AssistantAuditChange).to ?? (change as any);
          items.push({
            field,
            label: (fieldLabelMap as Record<string, string>)[field] ?? field,
            from: fromValue,
            to: toValue,
          });
        });
      }

      if (isInitial && items.length === 0) {
        const initFields = ["workflowStep", "status", "productPackageId", "simPhoneNumber", "trackingNumber"];
        initFields.forEach((field) => {
          const value = (payload as any)?.[field];
          if (value !== undefined) {
            items.push({
              field,
              label: (fieldLabelMap as Record<string, string>)[field] ?? field,
              to: value,
            });
          }
        });
      }

      return {
        audit,
        isInitial,
        items,
      };
    });
  }, [fieldLabelMap, sortedAudits, t]);

  // const renderChangeDescription = useCallback(
  //   (field: string, change: AssistantAuditChange, isInitial: boolean) => {
  //     const label = (fieldLabelMap as Record<string, string>)[field] ?? field;
  //     const toValue = formatValue(field, change.to);
  //     if (isInitial) {
  //       return (
  //         <>
  //           {t("assistant.timeline.createdAction")} [
  //           <FieldTag>{label}</FieldTag>
  //           ] {t("assistant.timeline.withValue")} [
  //           <ValueTag variant="new">{toValue}</ValueTag>
  //           ]
  //         </>
  //       );
  //     }
  //     const fromValue = formatValue(field, change.from);
  //     return (
  //       <>
  //         {t("assistant.timeline.updatedAction")} [
  //         <FieldTag>{label}</FieldTag>
  //         ] {t("assistant.timeline.from")} [
  //         <ValueTag variant="old">{fromValue}</ValueTag>
  //         ] {t("assistant.timeline.to")} [
  //         <ValueTag variant="new">{toValue}</ValueTag>
  //         ]
  //       </>
  //     );
  //   },
  //   [fieldLabelMap, formatValue, t]
  // );

  return (
    <Box
      sx={{
        px: { xs: 2, md: 4 },
        py: { xs: 3, md: 4 },
        bgcolor: "#f3f4f6",
        minHeight: "100%",
      }}
    >
      <Stack spacing={3} maxWidth={720} mx="auto">
        <Typography variant="h5" fontWeight={700} color="text.primary">
          {t("assistant.title")}
        </Typography>

        <Paper
          elevation={3}
          sx={{
            borderRadius: 3,
            px: { xs: 2, md: 3 },
            py: { xs: 2.5, md: 3 },
          }}
        >
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            sx={{
              flexWrap: { xs: "wrap", sm: "nowrap" },
              "& > *": { flexGrow: 1 },
            }}
          >
            <TextField
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder={t("assistant.search.placeholder")}
              fullWidth
              size="medium"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleSearch();
                }
              }}
              sx={{
                flexGrow: 1,
                bgcolor: "white",
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                },
              }}
            />
            <Button
              variant="contained"
              onClick={handleSearch}
              disabled={loading}
              sx={{
                minWidth: 140,
                height: 48,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                bgcolor: "#2563eb",
                "&:hover": {
                  bgcolor: "#1d4ed8",
                },
              }}
            >
              {loading ? t("assistant.search.loading") : t("assistant.search.button")}
            </Button>
          </Stack>
        </Paper>
        {order && (
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              px: { xs: 2, md: 3 },
              py: { xs: 2.5, md: 3 },
              bgcolor: "white",
              border: "1px solid",
              borderColor: "grey.200",
            }}
          >
            <Stack spacing={1.5}>
              <Typography variant="subtitle1" fontWeight={700}>
                {t("assistant.orderSummary.title")} ·{" "}
                {order.orderCode || emptyValueLabel}
              </Typography>
              <Divider />
              <Stack spacing={1.5}>
                {orderSummaryRows.map((row) => (
                  <Stack
                    key={row.label}
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography variant="body2" color="text.secondary">
                      {row.label}
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      textAlign="right"
                    >
                      {row.value}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Paper>
        )}
        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            px: { xs: 2, md: 3 },
            py: { xs: 2.5, md: 3 },
            bgcolor: "white",
            border: "1px solid",
            borderColor: "grey.200",
          }}
        >
          <Typography variant="h6" fontWeight={600} mb={2}>
            {t("assistant.timeline.title")}
          </Typography>
          {timelineEntries.length === 0 ? (
            <Typography color="text.secondary">
              {t("assistant.timeline.empty")}
            </Typography>
          ) : (
            <Stack spacing={3}>
              {timelineEntries.map(({ audit, items, isInitial }, index) => {
                if (!items.length) return null;
                return (
                  <Stack
                    direction="row"
                    spacing={2}
                    key={audit._id ?? `${audit.actorName}-${index}`}
                  >
                    <Stack alignItems="center">
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          bgcolor: isInitial ? "warning.main" : "primary.main",
                        }}
                      />
                      {index < sortedAudits.length - 1 && (
                        <Box
                          sx={{
                            width: 2,
                            flexGrow: 1,
                            bgcolor: "grey.200",
                            minHeight: 40,
                          }}
                        />
                      )}
                    </Stack>
                    <Paper
                      variant="outlined"
                      sx={{
                        flex: 1,
                        borderRadius: 2,
                        p: 2,
                        borderColor: isInitial ? "warning.light" : "grey.200",
                        bgcolor: isInitial ? "warning.50" : "grey.50",
                      }}
                    >
                      <Stack spacing={1}>
                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          justifyContent="space-between"
                          spacing={0.5}
                        >
                          <Typography variant="subtitle1" fontWeight={600}>
                            {isInitial
                              ? t("assistant.timeline.initLabel")
                              : formatDate(audit.createdAt)}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {t(
                              isInitial
                                ? "assistant.timeline.creator"
                                : "assistant.timeline.actor",
                              {
                                name:
                                  audit.actorName ??
                                  t("assistant.timeline.unknownActor"),
                              }
                            )}
                          </Typography>
                        </Stack>
                        {!isInitial && (
                          <Typography variant="body2" color="text.secondary">
                            {t("assistant.timeline.timestamp", {
                              value: formatDate(audit.createdAt),
                            })}
                          </Typography>
                        )}
                        <Divider sx={{ my: 1.5 }} />
                        <Stack spacing={0.5}>
                          {items.map((item) => {
                            const from = item.from !== undefined ? formatValue(item.field, item.from) : null;
                            const to = item.to !== undefined ? formatValue(item.field, item.to) : null;

                            if (item.isBilling) {
                              return (
                                <Typography key={item.field} variant="body2">
                                  <FieldTag>{item.label}</FieldTag>{" "}
                                  <ValueTag variant="new">{to}</ValueTag>
                                </Typography>
                              );
                            }

                            if (from !== null && to !== null) {
                              return (
                                <Typography key={item.field} variant="body2">
                                  <FieldTag>{item.label}</FieldTag>{" "}
                                  {t("assistant.timeline.from")}{" "}
                                  <ValueTag variant="old">{from}</ValueTag>{" "}
                                  {t("assistant.timeline.to")}{" "}
                                  <ValueTag variant="new">{to}</ValueTag>
                                </Typography>
                              );
                            }

                            if (to !== null) {
                              return (
                                <Typography key={item.field} variant="body2">
                                  <FieldTag>{item.label}</FieldTag>{" "}
                                  <ValueTag variant="new">{to}</ValueTag>
                                </Typography>
                              );
                            }

                            return null;
                          })}
                        </Stack>
                      </Stack>
                    </Paper>
                  </Stack>
                );
              })}
            </Stack>
          )}
        </Paper>
      </Stack>
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </Box>
  );
};

export default Assistant;
