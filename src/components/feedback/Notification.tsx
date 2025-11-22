import {
  Alert,
  Snackbar,
  type AlertColor,
  type SnackbarProps,
  type SnackbarCloseReason,
} from "@mui/material";
import { type SyntheticEvent } from "react";

export type NotificationSeverity = AlertColor;

export interface NotificationProps {
  open: boolean;
  message: string;
  severity?: NotificationSeverity;
  autoHideDuration?: number;
  anchorOrigin?: SnackbarProps["anchorOrigin"];
  onClose?: (event?: SyntheticEvent | Event, reason?: SnackbarCloseReason) => void;
}

const defaultAnchorOrigin: SnackbarProps["anchorOrigin"] = {
  vertical: "top",
  horizontal: "right",
};

export const Notification = ({
  open,
  message,
  severity = "info",
  autoHideDuration = 4000,
  anchorOrigin = defaultAnchorOrigin,
  onClose,
}: NotificationProps) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={anchorOrigin}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        sx={{
          width: "100%",
          fontWeight: 600,
          fontSize: "1.2rem",
          letterSpacing: 0.2,
          py: 2,
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default Notification;
