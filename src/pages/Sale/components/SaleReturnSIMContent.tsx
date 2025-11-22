import { Box, Paper, Typography } from "@mui/material";
import SimReturning from "../../../components/SimReturning";
import "../index.css";

const SaleReturnSIMContent = () => {
  const handleSuccess = () => {
    // eslint-disable-next-line no-console
    console.log("Sale - Sim return request created successfully");
  };

  return (
    <Box className="sale-child-content">
      <Typography variant="h5" fontWeight={700} mb={2}>
        Báo Trả SIM
      </Typography>

      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>
          Thông tin khách trả SIM
        </Typography>
        <SimReturning creator="SALE" onSuccess={handleSuccess} />
      </Paper>
    </Box>
  );
};

export default SaleReturnSIMContent;
