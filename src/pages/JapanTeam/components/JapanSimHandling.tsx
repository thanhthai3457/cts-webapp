import { Box, Paper, Stack, Typography } from "@mui/material";
import SimProcessing from "../../../components/SimProcessing";
import { useJapanHandlingRequestsQuery } from "../../../api/requests/queries";
import type { SimHandlingRequest } from "../../../types/request";
import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { approveHandlingRequest, cancelRequest } from "../../../api/requests";
import ConfirmDialog from "../../../components/ConfirmDialog";
import { Notification } from "../../../components/feedback/Notification";
import SimHandlingTable from "../../../components/SimHandlingTable";

export const JapanSimHandling = () => {
  const { t } = useTranslation();
  const {
    data: requests = [],
    isLoading,
    isError,
    refetch,
  } = useJapanHandlingRequestsQuery();
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    action: "approve" | "cancel";
    request: SimHandlingRequest | null;
  }>({
    action: "approve",
    request: null,
  });
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info",
  });

  const handleApprove = useCallback((request: SimHandlingRequest) => {
    setConfirmState({ action: "approve", request });
  }, []);

  const handleCancel = useCallback((request: SimHandlingRequest) => {
    setConfirmState({ action: "cancel", request });
  }, []);

  const closeDialog = () =>
    setConfirmState({ action: "approve", request: null });
  const handleCloseNotification = () =>
    setNotification((prev) => ({ ...prev, open: false }));

  const confirmDialog = useCallback(async () => {
    if (!confirmState.request) return;
    setActionLoadingId(confirmState.request._id);
    try {
      if (confirmState.action === "approve") {
        await approveHandlingRequest("japan", confirmState.request._id);
      } else {
        await cancelRequest(confirmState.request._id);
      }
      refetch();
      setNotification({
        open: true,
        message:
          confirmState.action === "approve"
            ? "Duyệt yêu cầu xử lý thành công."
            : "Huỷ yêu cầu xử lý thành công.",
        severity: "success",
      });
    } catch (error) {
      console.error("Failed to process handling request", error);
      setNotification({
        open: true,
        message: "Không thể xử lý yêu cầu. Vui lòng thử lại.",
        severity: "error",
      });
    } finally {
      setActionLoadingId(null);
      closeDialog();
    }
  }, [confirmState, refetch]);

  const handleSuccess = () => {
    refetch();
  };

  return (
    <Stack spacing={3}>
      <Paper elevation={1} sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Xử lý SIM
        </Typography>
        <SimProcessing creator="JAPAN" onSuccess={handleSuccess} />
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
              Danh sách yêu cầu xử lý
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Tổng yêu cầu: {requests.length}
            </Typography>
          </Box>
        </Stack>

        <SimHandlingTable
          rows={requests as SimHandlingRequest[]}
          loading={isLoading}
          isError={isError}
          actionLoadingId={actionLoadingId}
          onApprove={handleApprove}
          onCancel={handleCancel}
          simHeader="SIM / ICCID / IMEI"
          simWidth={180}
        />
      </Paper>
      <ConfirmDialog
        open={Boolean(confirmState.request)}
        title={
          confirmState.action === "approve"
            ? t("sim.handling.confirm.approveTitle", {
                defaultValue: "Xác nhận duyệt",
              })
            : t("sim.handling.confirm.cancelTitle", {
                defaultValue: "Xác nhận huỷ",
              })
        }
        description={
          confirmState.request
            ? t("sim.handling.confirm.description", {
                defaultValue: `${
                  confirmState.action === "approve" ? "Duyệt" : "Huỷ"
                } yêu cầu cho SIM ${confirmState.request.simNumber}?`,
                action:
                  confirmState.action === "approve"
                    ? t("sim.handling.actions.approve", {
                        defaultValue: "Duyệt",
                      })
                    : t("sim.handling.actions.cancel", {
                        defaultValue: "Huỷ",
                      }),
                simNumber: confirmState.request.simNumber,
              })
            : ""
        }
        confirmLabel={
          confirmState.action === "approve"
            ? t("sim.handling.actions.approve", {
                defaultValue: "Duyệt",
              })
            : t("sim.handling.actions.cancel", { defaultValue: "Huỷ" })
        }
        cancelLabel={t("common.close", { defaultValue: "Đóng" })}
        loading={Boolean(
          confirmState.request && actionLoadingId === confirmState.request._id
        )}
        onClose={closeDialog}
        onConfirm={confirmDialog}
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
