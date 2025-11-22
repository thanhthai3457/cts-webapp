import { Box, CircularProgress, Stack, Typography } from "@mui/material";

interface GradientLoaderCardProps {
  message: string;
  minHeight?: number;
  spinnerSize?: number;
}

export const GradientLoaderCard = ({
  message,
  minHeight = 220,
  spinnerSize = 36,
}: GradientLoaderCardProps) => {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 2,
        p: 4,
        minHeight,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "white",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(59,130,246,0.12) 0%, rgba(236,72,153,0.08) 45%, rgba(16,185,129,0.12) 100%)",
        }}
      />
      <Stack spacing={1.5} alignItems="center" sx={{ position: "relative" }}>
        <CircularProgress size={spinnerSize} color="primary" />
        <Typography variant="body2" color="text.secondary" fontWeight={500}>
          {message}
        </Typography>
      </Stack>
    </Box>
  );
};

export default GradientLoaderCard;
