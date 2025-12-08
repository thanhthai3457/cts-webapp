import { useEffect, useMemo, useState, useCallback } from "react";
import {
  Button,
  CircularProgress,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { type GridColDef } from "@mui/x-data-grid";
import { Notification } from "@/components/feedback/Notification";
import {
  updateJapanTrackingNumber,
  sendJapanOrderToSupport,
  updateJapanOrderStatus,
  type JapanTeamOrder,
  type OrderStatusFilter,
} from "@/api/orders";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isApiError } from "@/api/core/errors";
import { useTranslation } from "react-i18next";
import { DATA_PRODUCT, REGISTRATION_PACKAGES } from "@/store/feDatabase";
import MuiDataGrid from "@/components/MuiDataGrid";

type JapanOrderRow = JapanTeamOrder & { __rowId: string };

type JapanOrdersGridProps = {
  orders: JapanTeamOrder[];
  loading?: boolean;
  currentStatus: OrderStatusFilter;
};

const STATUS_CODES = ["PENDING", "PROVIDED", "EXPIRED"] as const;

export const JapanOrdersGrid = ({
  orders,
  loading,
  currentStatus,
}: JapanOrdersGridProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [trackingValues, setTrackingValues] = useState<Record<string, string>>(
    {}
  );
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info",
  });

  const rows = useMemo<JapanOrderRow[]>(
    () =>
      orders.map((order, index) => ({
        ...order,
        __rowId: String(order._id ?? order.orderCode ?? index),
      })),
    [orders]
  );

  useEffect(() => {
    const nextTracking: Record<string, string> = {};
    rows.forEach((order) => {
      nextTracking[order.__rowId] = order.trackingNumber ?? "";
    });
    setTrackingValues(nextTracking);
  }, [rows]);

  const packageNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    DATA_PRODUCT.forEach((pkg) => {
      map[pkg._id] = pkg.name;
    });
    return map;
  }, []);
  const oldPackageNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    REGISTRATION_PACKAGES.forEach((pkg) => {
      map[pkg._id] = pkg.name;
    });
    return map;
  }, []);

  const handleCloseNotification = () =>
    setNotification((prev) => ({ ...prev, open: false }));

  const invalidateQueries = () => {
    queryClient.invalidateQueries({
      queryKey: ["japanTeam", "orders", currentStatus],
    });
  };

  const showError = (error: unknown) => {
    const message = isApiError(error)
      ? error.message
      : error instanceof Error && error.message
      ? error.message
      : "Không thể cập nhật. Vui lòng thử lại.";
    setNotification({ open: true, severity: "error", message });
  };

  const trackingMutation = useMutation({
    mutationFn: updateJapanTrackingNumber,
    onSuccess: () => {
      setNotification({
        open: true,
        severity: "success",
        message: "Cập nhật mã vận đơn thành công.",
      });
      invalidateQueries();
    },
    onError: showError,
  });

  const sendToSupportMutation = useMutation({
    mutationFn: sendJapanOrderToSupport,
    onSuccess: () => {
      setNotification({
        open: true,
        severity: "success",
        message: "Đã gửi đơn hàng sang bộ phận Support.",
      });
      invalidateQueries();
    },
    onError: showError,
  });

  const statusMutation = useMutation({
    mutationFn: updateJapanOrderStatus,
    onSuccess: () => {
      setNotification({
        open: true,
        severity: "success",
        message: "Cập nhật trạng thái thành công.",
      });
      // Invalidate all statuses since the order moved between statuses
      queryClient.invalidateQueries({
        queryKey: ["japanTeam", "orders", "PENDING"],
      });
      queryClient.invalidateQueries({
        queryKey: ["japanTeam", "orders", "PROVIDED"],
      });
      queryClient.invalidateQueries({
        queryKey: ["japanTeam", "orders", "EXPIRED"],
      });
    },
    onError: showError,
  });

  const handleTrackingBlur = useCallback(
    (order: JapanOrderRow) => {
      if (!order._id) return;
      const nextValue = (trackingValues[order.__rowId] ?? "").trim();
      const originalValue = order.trackingNumber?.trim() ?? "";
      if (nextValue === originalValue) return;
      trackingMutation.mutate({
        _id: order._id,
        trackingNumber: nextValue,
      });
    },
    [trackingValues, trackingMutation]
  );

  const handleSendToSupport = (order: JapanOrderRow) => {
    if (!order._id) return;
    sendToSupportMutation.mutate({ _id: order._id });
  };

  const handleStatusChange = (order: JapanOrderRow, status: string) => {
    if (!order._id) return;
    statusMutation.mutate({
      _id: order._id,
      status: status as "PENDING" | "PROVIDED" | "EXPIRED",
    });
  };

  const getStatusLabel = (code: string) =>
    t(`japanOrder.status.${code.toLowerCase()}`, {
      defaultValue:
        code === "PENDING"
          ? "Chưa có hàng"
          : code === "PROVIDED"
          ? "Đã gửi"
          : "Hết hạn",
    });

  const columns: GridColDef<JapanOrderRow>[] = [
    {
      field: "japanStatus",
      headerName: t("japanOrder.columns.status", {
        defaultValue: "Trạng thái",
      }),
      width: 180,
      sortable: false,
      renderCell: ({ row }) => (
        <Select
          variant="standard"
          value={row.japanStatus ?? "PENDING"}
          size="small"
          fullWidth
          onChange={(event) => handleStatusChange(row, event.target.value)}
          disabled={
            statusMutation.isPending &&
            statusMutation.variables?._id === row._id
          }
          disableUnderline
          sx={{
            height: "100%",
            margin: 0,
            "& .MuiSelect-select": {
              textAlign: "center",
              padding: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            },
            "&:before, &:after": {
              display: "none",
            },
          }}
        >
          {STATUS_CODES.map((code) => (
            <MenuItem key={code} value={code}>
              {getStatusLabel(code)}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: "trackingNumber",
      headerName: t("japanOrder.columns.trackingNumber", {
        defaultValue: "Mã vận đơn",
      }),
      width: 200,
      sortable: false,
      renderCell: ({ row }) => (
        <TextField
          variant="standard"
          size="small"
          fullWidth
          InputProps={{
            disableUnderline: true,
            sx: {
              height: "100%",
              "& .MuiInputBase-input": {
                textAlign: "center",
                padding: 0,
              },
            },
          }}
          sx={{
            height: "100%",
            margin: 0,
            "& .MuiInput-root": {
              margin: 0,
              "&:before, &:after": {
                display: "none",
              },
            },
          }}
          value={trackingValues[row.__rowId] ?? ""}
          onChange={(event) =>
            setTrackingValues((prev) => ({
              ...prev,
              [row.__rowId]: event.target.value,
            }))
          }
          onBlur={() => handleTrackingBlur(row)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleTrackingBlur(row);
            }
          }}
          disabled={
            trackingMutation.isPending &&
            trackingMutation.variables?._id === row._id
          }
        />
      ),
    },
    {
      field: "simPhoneNumber",
      headerName: "Sim",
      width: 150,
    },
    {
      field: "orderCode",
      headerName: t("japanOrder.columns.orderCode", { defaultValue: "Mã đơn" }),
      width: 150,
    },
    {
      field: "affiliateNumber",
      headerName: t("japanOrder.columns.affiliate", {
        defaultValue: "Affiliate",
      }),
      width: 150,
      renderCell: ({ row, field }) => {
        const draftValue = (
          row.draftOrder as Record<string, unknown> | undefined
        )?.[field];
        return (
          (typeof draftValue === "string" ? draftValue : "") ||
          row.affiliateNumber ||
          ""
        );
      },
    },
    {
      field: "productPackageId",
      headerName: t("japanOrder.columns.package", { defaultValue: "Package" }),
      width: 160,
      valueFormatter: (value) => {
        if (!value) return "---";
        const key = String(value);
        return packageNameMap[key] ?? oldPackageNameMap[key] ?? key;
      },
    },
    {
      field: "customerName",
      headerName: t("japanOrder.columns.customerName", {
        defaultValue: "Khách hàng",
      }),
      width: 200,
      valueFormatter: (value) => value || "---",
    },
    {
      field: "customerPhoneNumber",
      headerName: t("japanOrder.columns.phoneNumber", {
        defaultValue: "SĐT Khách",
      }),
      width: 150,
      valueFormatter: (value) => value || "---",
    },
    {
      field: "actions",
      headerName: t("japanOrder.columns.actions", {
        defaultValue: "Gửi Support",
      }),
      width: 180,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => {
        if (row.workflowStep === "NEED_ADD_SIM") {
          return (
            <div>
              {t("japanOrder.actions.sentSupport", {
                defaultValue: "Đã gửi support",
              })}
            </div>
          );
        }
        return (
          <Button
            variant="contained"
            size="small"
            color="primary"
            onClick={() => handleSendToSupport(row)}
            disabled={
              sendToSupportMutation.isPending &&
              sendToSupportMutation.variables?._id === row._id
            }
            startIcon={
              sendToSupportMutation.isPending &&
              sendToSupportMutation.variables?._id === row._id ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
            sx={{
              width: 80,
              minWidth: 60,
              height: 40,
              minHeight: 40,
              px: 0,
              borderRadius: 2,
            }}
          >
            {t("japanOrder.actions.sendSupport", { defaultValue: "Gửi" })}
          </Button>
        );
      },
    },
  ];

  return (
    <Stack spacing={2}>
      <MuiDataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        getRowId={(row) => row.__rowId}
        pageSizeOptions={[20]}
        initialState={{
          pagination: { paginationModel: { pageSize: 20 } },
        }}
        autoHeight
      />
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </Stack>
  );
};
