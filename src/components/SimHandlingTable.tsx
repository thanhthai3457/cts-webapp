import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import { type GridColDef } from "@mui/x-data-grid";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { SimHandlingRequest } from "../types/request";
import { getActionLabel } from "../utils/simUtils";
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
          height: 48,
          minHeight: 48,
          px: 0,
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
          height: 48,
          minHeight: 48,
          px: 0,
        }}
      >
        {loading ? <CircularProgress size={16} color="inherit" /> : cancelLabel}
      </Button>
    </Stack>
  </Box>
);

type SimHandlingTableProps = {
  rows: SimHandlingRequest[];
  loading: boolean;
  isError?: boolean;
  actionLoadingId?: string | null;
  onApprove: (request: SimHandlingRequest) => void;
  onCancel: (request: SimHandlingRequest) => void;
  simHeader?: string;
  simWidth?: number;
  actionWidth?: number;
};

export const SimHandlingTable = ({
  rows,
  loading,
  isError = false,
  actionLoadingId = null,
  onApprove,
  onCancel,
  simHeader,
  simWidth = 180,
  actionWidth = 180,
}: SimHandlingTableProps) => {
  const { t } = useTranslation();

  const approveLabel = t("sim.handling.actions.approve", {
    defaultValue: "Duyệt",
  });
  const cancelLabel = t("sim.handling.actions.cancel", {
    defaultValue: "Huỷ",
  });

  const columns: GridColDef<SimHandlingRequest>[] = useMemo(
    () => [
      {
        field: "simNumber",
        headerName:
          simHeader ||
          t("sim.handling.table.simNumber", { defaultValue: "SIM / ICCID" }),
        width: simWidth,
        sortable: true,
        filterable: true,
      },
      {
        field: "action",
        headerName: t("sim.handling.table.action", { defaultValue: "Tác vụ" }),
        width: 120,
        sortable: true,
        filterable: true,
        valueFormatter: ({ value }) => getActionLabel(value),
      },
      {
        field: "customerName",
        headerName: t("sim.handling.table.customerName", {
          defaultValue: "Khách hàng",
        }),
        width: 150,
        sortable: true,
        filterable: true,
      },
      {
        field: "customerPhoneNumber",
        headerName: t("sim.handling.table.customerPhoneNumber", {
          defaultValue: "Số điện thoại",
        }),
        width: 150,
        sortable: true,
        filterable: true,
      },
      {
        field: "notice",
        headerName: t("sim.handling.table.notice", { defaultValue: "Ghi chú" }),
        flex: 1,
        sortable: true,
        filterable: true,
        valueFormatter: ({ value }) => value || "---",
      },
      {
        field: "actions",
        headerName: t("sim.handling.table.actions", { defaultValue: "Action" }),
        width: actionWidth,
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
      actionWidth,
      actionLoadingId,
      approveLabel,
      cancelLabel,
      onApprove,
      onCancel,
      simHeader,
      simWidth,
      t,
    ]
  );

  if ((!rows.length && !loading) || isError) {
    return (
      <>
        {isError && (
          <Typography color="error" mb={2}>
            {t("sim.handling.table.error", {
              defaultValue: "Không thể tải danh sách yêu cầu. Vui lòng thử lại sau.",
            })}
          </Typography>
        )}
        <Typography color="text.secondary" align="center" py={4}>
          {t("sim.handling.table.empty", { defaultValue: "Chưa có yêu cầu nào" })}
        </Typography>
      </>
    );
  }

  return (
    <>
      {isError && (
        <Typography color="error" mb={2}>
          {t("sim.handling.table.error", {
            defaultValue: "Không thể tải danh sách yêu cầu. Vui lòng thử lại sau.",
          })}
        </Typography>
      )}
      <MuiDataGrid rows={rows} columns={columns} loading={loading} />
    </>
  );
};

export default SimHandlingTable;
