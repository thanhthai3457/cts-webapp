import { useEffect, useMemo, useState, useCallback } from "react";
import { Paper, Stack, TextField, Typography, Button } from "@mui/material";
import { type GridColDef } from "@mui/x-data-grid";
import MuiDataGrid from "@/components/MuiDataGrid";
import {
  useSupportJapanOrdersQuery,
  supportJapanOrdersBaseKey,
} from "@/api/orders/queries";
import { type JapanTeamOrder, updateJapanSimPhoneNumber } from "@/api/orders";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Notification } from "@/components/feedback/Notification";
import { isApiError } from "@/api/core/errors";
import { DATA_PRODUCT } from "@/store/feDatabase";
import { useTranslation } from "react-i18next";

type SupportJapanRow = JapanTeamOrder & { __rowId: string };

export const SupportJapan = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 20,
  });
  const { data, isLoading } = useSupportJapanOrdersQuery(
    paginationModel.page + 1
  );
  const rowsData = data?.orders ?? [];
  const totalRows = data?.total ?? 0;

  const rows = useMemo<SupportJapanRow[]>(
    () =>
      rowsData.map((order: JapanTeamOrder, index: number) => ({
        ...order,
        __rowId: String(order._id ?? order.orderCode ?? index),
      })),
    [rowsData]
  );

  const [simValues, setSimValues] = useState<Record<string, string>>({});
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info",
  });

  useEffect(() => {
    const nextValues: Record<string, string> = {};
    rows.forEach((order) => {
      nextValues[order.__rowId] = order.simPhoneNumber ?? "";
    });
    setSimValues(nextValues);
  }, [rows]);

  const handleCloseNotification = () =>
    setNotification((prev) => ({ ...prev, open: false }));

  const packageNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    DATA_PRODUCT.forEach((pkg) => {
      map[pkg._id] = pkg.name;
    });
    return map;
  }, []);

  const simMutation = useMutation({
    mutationFn: updateJapanSimPhoneNumber,
    onSuccess: () => {
      setNotification({
        open: true,
        severity: "success",
        message: t("supportJapan.simUpdate.success", {
          defaultValue: "Cập nhật SĐT SIM thành công.",
        }),
      });
      queryClient.invalidateQueries({ queryKey: supportJapanOrdersBaseKey });
    },
    onError: (error) => {
      const message = isApiError(error)
        ? error.message
        : t("supportJapan.simUpdate.error", {
            defaultValue: "Không thể cập nhật số SIM. Vui lòng thử lại.",
          });
      setNotification({ open: true, severity: "error", message });
    },
  });

  const handleComplete = useCallback(
    (row: SupportJapanRow) => {
      if (!row._id) return;
      const nextValue = (simValues[row.__rowId] ?? "").trim();
      if (!nextValue) {
        setNotification({
          open: true,
          severity: "error",
          message: t("supportJapan.simUpdate.missing", {
            defaultValue: "Vui lòng nhập số SIM trước khi hoàn thành.",
          }),
        });
        return;
      }
      simMutation.mutate({
        _id: row._id,
        simPhoneNumber: nextValue,
      });
    },
    [simValues, simMutation, t]
  );

  const columns = useMemo<GridColDef<SupportJapanRow>[]>(
    () => [
      {
        field: "simPhoneNumber",
        headerName: t("supportJapan.columns.simPhone", {
          defaultValue: "Số SIM",
        }),
        flex: 1,
        minWidth: 180,
        sortable: false,
        filterable: false,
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
            value={simValues[row.__rowId] ?? ""}
            onChange={(event) =>
              setSimValues((prev) => ({
                ...prev,
                [row.__rowId]: event.target.value,
              }))
            }
            disabled={
              simMutation.isPending && simMutation.variables?._id === row._id
            }
          />
        ),
      },
      {
        field: "trackingNumber",
        headerName: t("supportJapan.columns.trackingNumber", {
          defaultValue: "Mã vận đơn",
        }),
        flex: 1,
        minWidth: 180,
        valueFormatter: (value) => value || "---",
      },
      {
        field: "orderCode",
        headerName: t("supportJapan.columns.orderCode", {
          defaultValue: "Mã đơn",
        }),
        flex: 1,
        minWidth: 140,
        valueFormatter: (value) => value || "---",
      },
      {
        field: "affiliateNumber",
        headerName: t("supportJapan.columns.affiliate", {
          defaultValue: "Affiliate",
        }),
        flex: 1,
        minWidth: 150,
        valueFormatter: (value) => value || "---",
      },
      {
        field: "productPackageId",
        headerName: t("supportJapan.columns.package", {
          defaultValue: "Package",
        }),
        flex: 1,
        minWidth: 150,
        valueFormatter: (value) => {
          if (!value) return "---";
          const key = String(value);
          return packageNameMap[key] ?? key;
        },
      },
      {
        field: "customerName",
        headerName: t("supportJapan.columns.customerName", {
          defaultValue: "Khách hàng",
        }),
        flex: 1,
        minWidth: 160,
        valueFormatter: (value) => value || "---",
      },
      {
        field: "phoneNumber",
        headerName: t("supportJapan.columns.phoneNumber", {
          defaultValue: "SĐT Khách",
        }),
        flex: 1,
        minWidth: 140,
        valueFormatter: (value) => value || "---",
      },
      {
        field: "actions",
        headerName: t("supportJapan.columns.actions", {
          defaultValue: "Hoàn thành",
        }),
        width: 160,
        sortable: false,
        filterable: false,
        renderCell: ({ row }) => {
          const hasSim = Boolean(row.simPhoneNumber?.trim());
          if (hasSim) {
            return (
              <div>
                {t("supportJapan.actions.completed", {
                  defaultValue: "Đã hoàn thành",
                })}
              </div>
            );
          }
          return (
            <Button
              variant="contained"
              size="small"
              color="primary"
              onClick={() => handleComplete(row)}
              disabled={
                simMutation.isPending && simMutation.variables?._id === row._id
              }
              sx={{
                width: 100,
                minWidth: 60,
                height: 40,
                minHeight: 40,
                px: 0,
                borderRadius: 2,
              }}
            >
              {t("supportJapan.actions.complete", {
                defaultValue: "Hoàn thành",
              })}
            </Button>
          );
        },
      },
    ],
    [simValues, simMutation, handleComplete, packageNameMap, t]
  );

  return (
    <Stack spacing={2.5}>
      <Paper
        elevation={0}
        sx={{
          borderRadius: 2,
          p: 3,
          bgcolor: "white",
        }}
      >
        <Typography variant="h6" fontWeight={700} mb={2}>
          {t("supportJapan.title", {
            defaultValue: "Danh sách đơn cần cập nhật Nhật",
          })}
        </Typography>
        <MuiDataGrid
          rows={rows}
          columns={columns}
          loading={isLoading}
          autoHeight
          rowCount={totalRows}
          paginationMode="server"
          paginationModel={paginationModel}
          onPaginationModelChange={(model) => {
            setPaginationModel(model);
          }}
          pageSizeOptions={[20]}
        />
      </Paper>
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </Stack>
  );
};
