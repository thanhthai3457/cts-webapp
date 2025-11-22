import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Stack,
  CircularProgress,
} from '@mui/material'

type ConfirmDialogProps = {
  open: boolean
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  loading?: boolean
  onClose: () => void
  onConfirm: () => void
}

const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Đóng',
  loading = false,
  onClose,
  onConfirm,
}: ConfirmDialogProps) => (
  <Dialog
    open={open}
    onClose={loading ? undefined : onClose}
    fullWidth
    maxWidth="xs"
    PaperProps={{
      sx: {
        borderRadius: 2,
        boxShadow: (theme) => theme.shadows[10],
      },
    }}
  >
    <DialogTitle>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography variant="h6" component="span">
          {title}
        </Typography>
      </Stack>
    </DialogTitle>
    {description && (
      <DialogContent dividers>
        <Typography color="text.secondary">{description}</Typography>
      </DialogContent>
    )}
    <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
      <Button onClick={onClose} disabled={loading} variant="outlined" fullWidth>
        {cancelLabel}
      </Button>
      <Button
        onClick={onConfirm}
        variant="contained"
        color="primary"
        fullWidth
        disabled={loading}
        startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
      >
        {loading ? 'Đang xử lý...' : confirmLabel}
      </Button>
    </DialogActions>
  </Dialog>
)

export default ConfirmDialog
