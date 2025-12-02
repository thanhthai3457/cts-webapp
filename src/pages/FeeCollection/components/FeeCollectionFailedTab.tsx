import { Box, Typography } from "@mui/material";

const FeeCollectionFailedTab = ({ text }: { text: string }) => (
  <Box sx={{ p: { xs: 2, md: 3 } }}>
    <Typography variant="body2" color="text.secondary">
      {text}
    </Typography>
  </Box>
);

export default FeeCollectionFailedTab;
