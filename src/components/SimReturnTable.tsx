import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { type GridColDef } from "@mui/x-data-grid";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { SimReturningRequest } from "../types/request";
import MuiDataGrid from "./MuiDataGrid";

type ActionsCellProps = {
  loading: boolean;
  onApprove: () => void;
  onCancel: () => void;
  approveLabel: string;
  cancelLabel: string;
};

const ActionsCellRenderer = ({
  loading,
  onApprove,
  onCancel,
  approveLabel,
  cancelLabel,
}: ActionsCellProps) => (
  <Box
    sx={{
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
      <Button
        variant="contained"
        size="small"
        color="success"
        disableElevation
        disabled={loading}
        onClick={onApprove}
        sx={{
          width: 60,
          minWidth: 60,
          height: 40,
          minHeight: 40,
          px: 0,
          borderRadius: 4,
        }}
      >
        {loading ? <CircularProgress size={16} color="inherit" /> : approveLabel}
      </Button>
      <Button
        variant="outlined"
        size="small"
        color="error"
        disabled={loading}
        onClick={onCancel}
        sx={{
          width: 60,
          minWidth: 60,
          height: 40,
          minHeight: 40,
          px: 0,
          borderRadius: 4,
        }}
      >
        {loading ? <CircularProgress size={16} color="inherit" /> : cancelLabel}
      </Button>
    </Stack>
  </Box>
);

type SimReturnTableProps = {
  rows: SimReturningRequest[];
  loading: boolean;
  isError?: boolean;
  actionLoadingId?: string | null;
  onApprove: (request: SimReturningRequest) => void;
  onCancel: (request: SimReturningRequest) => void;
  orderCodeWidth?: number;
};

export const SimReturnTable = ({
  rows,
  loading,
  isError = false,
  actionLoadingId = null,
  onApprove,
  onCancel,
  orderCodeWidth = 120,
}: SimReturnTableProps) => {
  const { t } = useTranslation();

  const reasonLabelMap = useMemo(
    () => ({
      notUse: t("sim.returning.reasons.notUse"),
      faulty: t("sim.returning.reasons.faulty"),
      changePlan: t("sim.returning.reasons.changePlan"),
      customerRequest: t("sim.returning.reasons.customerRequest"),
    }),
    [t]
  );

  const approveLabel = t("sim.returning.actions.approve", {
    defaultValue: "Duyệt",
  });
  const cancelLabel = t("sim.returning.actions.cancel", {
    defaultValue: "Huỷ",
  });

  const columns: GridColDef<SimReturningRequest>[] = useMemo(
    () => [
      {
        field: "orderCode",
        headerName: t("sim.returning.table.orderCode", { defaultValue: "Mã đơn" }),
        width: orderCodeWidth,
        sortable: true,
        filterable: true,
      },
      {
        field: "customerName",
        headerName: t("sim.returning.table.customerName", { defaultValue: "Khách hàng" }),
        width: 150,
        sortable: true,
        filterable: true,
      },
      {
        field: "customerPhoneNumber",
        headerName: t("sim.returning.table.customerPhoneNumber", {
          defaultValue: "Số điện thoại",
        }),
        width: 150,
        sortable: true,
        filterable: true,
      },
      {
        field: "returnReason",
        headerName: t("sim.returning.table.returnReason", { defaultValue: "Lý do" }),
        width: 150,
        sortable: true,
        filterable: true,
        valueFormatter: (value) => {
          if (!value) return "---";
          const key = String(value) as keyof typeof reasonLabelMap;
          return reasonLabelMap[key] || "---";
        },
      },
      {
        field: "notice",
        headerName: t("sim.returning.table.notice", { defaultValue: "Ghi chú" }),
        flex: 1,
        sortable: true,
        filterable: true,
        valueFormatter: (value) => value || "---",
      },
      {
        field: "actions",
        headerName: t("sim.returning.table.actions", { defaultValue: "Action" }),
        width: 180,
        sortable: false,
        filterable: false,
        renderCell: (params) => (
          <ActionsCellRenderer
            loading={actionLoadingId === params.row._id}
            onApprove={() => onApprove(params.row)}
            onCancel={() => onCancel(params.row)}
            approveLabel={approveLabel}
            cancelLabel={cancelLabel}
          />
        ),
      },
    ],
    [
      approveLabel,
      cancelLabel,
      orderCodeWidth,
      reasonLabelMap,
      actionLoadingId,
      onApprove,
      onCancel,
      t,
    ]
  );

  if ((!rows.length && !loading) || isError) {
    return (
      <>
        {isError && (
          <Typography color="error" mb={2}>
            {t("sim.returning.table.error", {
              defaultValue: "Không thể tải danh sách yêu cầu. Vui lòng thử lại sau.",
            })}
          </Typography>
        )}
        <Typography color="text.secondary" align="center" py={4}>
          {t("sim.returning.table.empty", { defaultValue: "Chưa có yêu cầu nào" })}
        </Typography>
      </>
    );
  }

  return (
    <>
      {isError && (
        <Typography color="error" mb={2}>
          {t("sim.returning.table.error", {
            defaultValue: "Không thể tải danh sách yêu cầu. Vui lòng thử lại sau.",
          })}
        </Typography>
      )}
      <MuiDataGrid rows={rows} columns={columns} loading={loading} />
    </>
  );
};

export default SimReturnTable;
