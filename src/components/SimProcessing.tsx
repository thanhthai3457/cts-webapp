import { useState } from "react";
import {
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { searchOrdersForRequest, SearchOrderRequestType } from "../api/orders";
import { createHandleRequest } from "../api/requests";
import { Controller, useForm } from "react-hook-form";
import { Notification } from "./feedback/Notification";
import { ERROR_MESSAGES } from "../constants/errorMessages";
import { useLanguageStore } from "../store/useLanguageStore";
import { isApiError } from "../api/core/errors";
import { RequestCreator } from "@/types/request";

export type ActionType = "CUT" | "UNLOCKED" | "REISSUE" | "CANCELLED" | "";

// Keep for backward compatibility (used in other components)
export const ACTION_OPTIONS: { value: ActionType; label: string }[] = [
  { value: "CUT", label: "Cắt SIM" },
  { value: "UNLOCKED", label: "Mở SIM" },
  { value: "REISSUE", label: "Làm mới SIM" },
  { value: "CANCELLED", label: "Hủy SIM" },
];

export type SimProcessingFormValues = {
  sim: string
  action: ActionType
  notice: string
}

type SimProcessingProps = {
  creator: RequestCreator
  onSuccess?: () => void
  isSubmitting?: boolean
}

const SimProcessing = ({
  creator,
  onSuccess,
  isSubmitting: externalSubmitting = false,
}: SimProcessingProps) => {
  const { t } = useTranslation();

  const actionOptions: { value: ActionType; label: string }[] = [
    { value: "CUT", label: t("sim.processing.actions.cut") },
    { value: "UNLOCKED", label: t("sim.processing.actions.unlock") },
    { value: "REISSUE", label: t("sim.processing.actions.reissue") },
    { value: "CANCELLED", label: t("sim.processing.actions.cancel") },
  ];

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm<SimProcessingFormValues>({
    defaultValues: {
      sim: "",
      action: "" as ActionType,
      notice: "",
    },
  });

  const simValue = watch("sim");
  const actionValue = watch("action");

  const [customerName, setCustomerName] = useState("");
  const [customerPhoneNumber, setCustomerPhoneNumber] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "info" });
  const [simId, setSimId] = useState<string>("");
  const language = useLanguageStore((state) => state.language);

  const handleCloseNotification = () =>
    setNotification((prev) => ({ ...prev, open: false }));

  const onSubmit = async (values: SimProcessingFormValues) => {
    const trimmedSim = values.sim.trim();
    if (
      !trimmedSim ||
      !values.action ||
      !customerName ||
      !customerPhoneNumber ||
      !simId
    ) {
      return;
    }

    try {
      await createHandleRequest({
        simId,
        action: values.action,
        notice: values.notice.trim(),
        customerName,
        customerPhoneNumber,
        creator,
      });

      reset();
      setCustomerName("");
      setCustomerPhoneNumber("");
      setSimId("");
      onSuccess?.();
    } catch (error) {
      console.error("Error creating handle request:", error);
    }
  };

  const handleSearchSim = async () => {
    const trimmedSim = simValue.trim();
    if (!trimmedSim) {
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchOrdersForRequest(
        trimmedSim,
        SearchOrderRequestType.SIM_ICCID_IMEI
      );
      if (results.length > 0) {
        const order = results[0];
        setCustomerName(order.customerName);
        setCustomerPhoneNumber(order.customerPhoneNumber);
        if (order._id) {
          setSimId(order._id);
        } else {
          setSimId("");
        }
        if (order.simPhoneNumber) {
          setValue("sim", order.simPhoneNumber, { shouldDirty: true });
        }
      } else {
        setCustomerName("");
        setCustomerPhoneNumber("");
        setSimId("");
      }
    } catch (error) {
      console.error("Error searching SIM:", error);
      setCustomerName("");
      setCustomerPhoneNumber("");
      if (isApiError(error)) {
        const errorCode = (error.data as { errorCode?: string })?.errorCode;
        if (error.status === 404 && errorCode && ERROR_MESSAGES[errorCode as keyof typeof ERROR_MESSAGES]) {
          const translations = ERROR_MESSAGES[errorCode as keyof typeof ERROR_MESSAGES]
          const localizedMessage =
            translations[language as keyof typeof translations] ?? translations.vi;
          setNotification({
            open: true,
            message: localizedMessage,
            severity: "error",
          });
        }
      }
    } finally {
      setIsSearching(false);
    }
  };

  const isSubmitDisabled =
    !simValue.trim() ||
    !actionValue ||
    !customerName ||
    !customerPhoneNumber ||
    !simId ||
    isSubmitting ||
    externalSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        <Grid container spacing={1} alignItems="stretch">
          <Grid size={{ xs: 12, md: 9 }}>
            <Controller
              name="sim"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  size="small"
                  label={t("sim.processing.fields.simQuery")}
                  placeholder={t("sim.processing.fields.simQueryPlaceholder")}
                  InputProps={{
                    endAdornment: isSearching ? (
                      <InputAdornment position="end">
                        <CircularProgress size={20} />
                      </InputAdornment>
                    ) : null,
                  }}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSearchSim}
              disabled={isSearching || !simValue.trim()}
              fullWidth
            >
              {t("sim.processing.buttons.search")}
            </Button>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name="action"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel id="sim-action-label">
                    {t("sim.processing.fields.action")} *
                  </InputLabel>
                  <Select
                    {...field}
                    labelId="sim-action-label"
                    label={`${t("sim.processing.fields.action")} *`}
                    value={field.value ?? ""}
                    onChange={(event) =>
                      field.onChange(event.target.value as ActionType)
                    }
                  >
                    {actionOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>
                    {t("sim.processing.fields.actionHelper")}
                  </FormHelperText>
                </FormControl>
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Grid container spacing={1}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label={t("sim.processing.fields.customerName")}
                  value={customerName}
                  disabled
                  InputLabelProps={{ shrink: Boolean(customerName) }}
                  sx={{
                    "& .MuiInputBase-input.Mui-disabled": {
                      cursor: "not-allowed",
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label={t("sim.processing.fields.customerPhoneNumber")}
                  value={customerPhoneNumber}
                  disabled
                  InputLabelProps={{ shrink: Boolean(customerPhoneNumber) }}
                  sx={{
                    "& .MuiInputBase-input.Mui-disabled": {
                      cursor: "not-allowed",
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        <Controller
          name="notice"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              multiline
              minRows={3}
              label={t("sim.processing.fields.notice")}
              placeholder={t("sim.processing.fields.noticePlaceholder")}
            />
          )}
        />

        <Button type="submit" variant="contained" disabled={isSubmitDisabled} fullWidth>
          {t("sim.processing.buttons.submit")}
        </Button>
      </Stack>
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </form>
  );
};

export default SimProcessing
