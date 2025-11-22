import { LinearProgress, type LinearProgressProps, type SxProps, type Theme } from "@mui/material";

interface LinearFetchIndicatorProps {
  active: boolean;
  height?: number;
  sx?: SxProps<Theme>;
  variant?: LinearProgressProps["variant"];
}

export const LinearFetchIndicator = ({
  active,
  height = 6,
  sx,
  variant = "indeterminate",
}: LinearFetchIndicatorProps) => {
  if (!active) {
    return null;
  }

  return (
    <LinearProgress
      variant={variant}
      sx={{
        borderRadius: 999,
        height,
        backgroundColor: "rgba(59,130,246,0.08)",
        "& .MuiLinearProgress-bar": {
          borderRadius: 999,
        },
        ...sx,
      }}
    />
  );
};

export default LinearFetchIndicator;
