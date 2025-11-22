import { Box, Paper, Stack, Typography } from "@mui/material";
import SimReturning from "../../../components/SimReturning";
import { useSupportReturnRequestsQuery } from "../../../api/requests/queries";
import type { SimReturningRequest } from "../../../types/request";
import { useState, useCallback } from "react";
import { approveReturnRequest, cancelRequest } from "../../../api/requests";
import ConfirmDialog from "../../../components/ConfirmDialog";
import { Notification } from "../../../components/feedback/Notification";
import SimReturnTable from "../../../components/SimReturnTable";

export const SimReturn = () => {
  const {
    data: returnRequests = [],
    isLoading,
    isError,
    refetch,
  } = useSupportReturnRequestsQuery();
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    action: "approve" | "cancel";
    request: SimReturningRequest | null;
  }>({ action: "approve", request: null });
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info",
  });

  const handleApprove = useCallback(
    (request: SimReturningRequest) => {
      setConfirmState({ action: "approve", request });
    },
    []
  );

  const handleCancel = useCallback((request: SimReturningRequest) => {
    setConfirmState({ action: "cancel", request });
  }, []);

  const handleCloseDialog = () => {
    setConfirmState({ action: "approve", request: null });
  };

  const handleCloseNotification = () =>
    setNotification((prev) => ({ ...prev, open: false }));

  const handleConfirmDialog = async () => {
    if (!confirmState.request) return;
    setActionLoadingId(confirmState.request._id);
    try {
      if (confirmState.action === "approve") {
        await approveReturnRequest("support", confirmState.request._id);
      } else {
        await cancelRequest(confirmState.request._id);
      }
      refetch();
      setNotification({
        open: true,
        message:
          confirmState.action === "approve"
            ? "Duyệt yêu cầu thành công."
            : "Huỷ yêu cầu thành công.",
        severity: "success",
      });
    } catch (error) {
      console.error("Failed to process request", error);
      setNotification({
        open: true,
        message: "Không thể xử lý yêu cầu. Vui lòng thử lại.",
        severity: "error",
      });
    } finally {
      setActionLoadingId(null);
      handleCloseDialog();
    }
  };

  const handleSuccess = () => {
    refetch();
  };

  return (
    <Stack spacing={3}>
      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Báo trả SIM
        </Typography>
        <SimReturning creator="SUPPORT" onSuccess={handleSuccess} />
      </Paper>

      <Paper elevation={1} sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          spacing={1}
          mb={2}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Danh sách yêu cầu báo trả
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tổng yêu cầu: {returnRequests.length}
            </Typography>
          </Box>
        </Stack>

        <SimReturnTable
          rows={returnRequests}
          loading={isLoading}
          isError={isError}
          actionLoadingId={actionLoadingId}
          onApprove={handleApprove}
          onCancel={handleCancel}
          orderCodeWidth={120}
        />
      </Paper>
      <ConfirmDialog
        open={Boolean(confirmState.request)}
        title={
          confirmState.action === "approve"
            ? "Xác nhận duyệt"
            : "Xác nhận huỷ"
        }
        description={
          confirmState.request
            ? `${confirmState.action === "approve" ? "Duyệt" : "Huỷ"} yêu cầu cho đơn ${
                confirmState.request.orderCode
              }?`
            : ""
        }
        confirmLabel={confirmState.action === "approve" ? "Duyệt" : "Huỷ"}
        cancelLabel="Đóng"
        loading={
          Boolean(
            confirmState.request &&
              actionLoadingId === confirmState.request._id
          )
        }
        onClose={handleCloseDialog}
        onConfirm={handleConfirmDialog}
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
