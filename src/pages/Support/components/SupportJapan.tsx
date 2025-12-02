import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import {
  Paper,
  Stack,
  TextField,
  Typography,
  Button,
  Autocomplete,
  Chip,
  Box,
} from "@mui/material";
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
import { searchSims } from "@/api/sim";
import type { SIM } from "@/types/sim";
import { SIM_STATUS } from "@/types/sim";
import { SIM_STATUS_LABEL_MAPPING } from "@/components/SimStatusChip";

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
  const [simSelectedIds, setSimSelectedIds] = useState<Record<string, string>>({});
  const [simOptions, setSimOptions] = useState<Record<string, SIM[]>>({});
  const searchTimersRef = useRef<
    Record<string, ReturnType<typeof setTimeout> | undefined>
  >({});
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "info" as "success" | "error" | "info",
  });

  useEffect(() => {
    const nextValues: Record<string, string> = {};
    const nextIds: Record<string, string> = {};
    rows.forEach((order) => {
      nextValues[order.__rowId] = order.simPhoneNumber ?? "";
      if (order.simId) {
        nextIds[order.__rowId] = order.simId;
      }
    });
    setSimValues(nextValues);
    setSimSelectedIds(nextIds);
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

  const fetchSimOptions = useCallback(
    async (searchValue: string, rowId: string) => {
      if (!searchValue.trim()) {
        setSimOptions((prev) => ({ ...prev, [rowId]: [] }));
        return;
      }
      try {
        const sims = await searchSims({
          searchType: "SIM",
          searchValue: searchValue.trim(),
        });
        setSimOptions((prev) => ({ ...prev, [rowId]: sims }));
      } catch (error) {
        console.error("Failed to search sims", error);
      }
    },
    []
  );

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
      const selectedSimId = simSelectedIds[row.__rowId];
      if (!selectedSimId) {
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
        orderId: row._id,
        simId: selectedSimId,
      });
    },
    [simSelectedIds, simMutation, t]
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
        renderCell: (params) => {
          const { formattedValue, row } = params;
          if (formattedValue) return formattedValue;
          return (
            <Autocomplete
              options={simOptions[row.__rowId] ?? []}
              getOptionLabel={(option) =>
                typeof option === "string"
                  ? option
                  : option.phoneNumber || option.iccid || ""
              }
              value={null}
              inputValue={simValues[row.__rowId] ?? ""}
              sx={{
                height: "100%",
              }}
              filterOptions={(x) => x}
              onInputChange={(_event, newInputValue, reason) => {
                if (reason === "input") {
                  setSimValues((prev) => ({
                    ...prev,
                    [row.__rowId]: newInputValue,
                  }));
                  setSimSelectedIds((prev) => {
                    const next = { ...prev };
                    delete next[row.__rowId];
                    return next;
                  });
                  if (searchTimersRef.current[row.__rowId]) {
                    clearTimeout(searchTimersRef.current[row.__rowId]);
                  }
                  searchTimersRef.current[row.__rowId] = setTimeout(() => {
                    fetchSimOptions(newInputValue, row.__rowId);
                  }, 300);
                }
              }}
              slotProps={{
                popper: {
                  sx: {
                    opacity: 1,
                    minWidth: "max-content",
                    "& .MuiAutocomplete-listbox": {
                      maxHeight: 300,
                      overflowY: "auto",
                      "&::-webkit-scrollbar": { width: 0 },
                      "&::-webkit-scrollbar-track": { bgcolor: "transparent" },
                      "&::-webkit-scrollbar-thumb": { bgcolor: "transparent" },
                    },
                  },
                },
              }}
              onChange={(_event, newValue) => {
                const nextValue =
                  typeof newValue === "string"
                    ? newValue
                    : newValue?.phoneNumber || newValue?.iccid || "";
                setSimValues((prev) => ({
                  ...prev,
                  [row.__rowId]: nextValue,
                }));
                const nextId =
                  typeof newValue === "string" ? "" : newValue?._id || "";
                setSimSelectedIds((prev) => ({
                  ...prev,
                  [row.__rowId]: nextId,
                }));
              }}
              renderOption={(optionProps, option) => {
                const status = (option as SIM).status as SIM_STATUS | undefined;
                const mapping = status
                  ? SIM_STATUS_LABEL_MAPPING[
                      status as keyof typeof SIM_STATUS_LABEL_MAPPING
                    ]
                  : undefined;
                const chipLabel =
                  (mapping &&
                    t(mapping.labelKey, {
                      defaultValue: status ?? "...",
                    })) ||
                  status ||
                  "...";

                return (
                  <li
                    {...optionProps}
                    key={(option as SIM)._id}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      sx={{ width: "100%", py: 0.5 }}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2">
                          SIM: {(option as SIM).phoneNumber}
                        </Typography>
                        <Typography variant="body2">
                          ICCID: {(option as SIM).iccid}
                        </Typography>
                        <Typography variant="body2">
                          IMEI: {(option as SIM).imei}
                        </Typography>
                      </Box>
                      <Chip
                        label={chipLabel}
                        size="small"
                        sx={{
                          opacity: 1,
                          bgcolor: mapping?.color,
                          color: mapping?.textColor ?? "#fff",
                          fontWeight: 600,
                        }}
                      />
                    </Stack>
                  </li>
                );
              }}
              renderInput={(inputParams) => (
                <TextField
                  {...inputParams}
                  variant="standard"
                  size="small"
                  fullWidth
                  value={simValues[row.__rowId]}
                  slotProps={{
                    input: {
                      ...inputParams.InputProps,
                      disableUnderline: true,
                      sx: {
                        height: "100%",
                        "& .MuiInputBase-input": {
                          textAlign: "center",
                          padding: 0,
                        },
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
                />
              )}
              disabled={
                simMutation.isPending && simMutation.variables?.orderId === row._id
              }
            />
          );
        },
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
        field: "iccid",
        headerName: t("supportJapan.columns.iccid", { defaultValue: "ICCID" }),
        flex: 1,
        minWidth: 180,
        valueFormatter: (value) => value || "---",
      },
      {
        field: "imei",
        headerName: t("supportJapan.columns.imei", { defaultValue: "IMEI" }),
        flex: 1,
        minWidth: 180,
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
                simMutation.isPending && simMutation.variables?.orderId === row._id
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
