import {
  Box,
  Paper,
  Typography,
} from "@mui/material";
import "../index.css";
import SimProcessing from "../../../components/SimProcessing";

const SaleProcessSIMContent = () => {
  const handleSuccess = () => {
    // eslint-disable-next-line no-console
    console.log("Sale - Sim processing request created successfully");
  };

  return (
    <Box className="sale-child-content">
      <Typography variant="h5" fontWeight={700} mb={2}>
        Xử Lý SIM
      </Typography>

      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Gửi Yêu Cầu Xử Lý SIM
        </Typography>
        <SimProcessing creator="SALE" onSuccess={handleSuccess} />
      </Paper>
    </Box>
  );
};

export default SaleProcessSIMContent;
