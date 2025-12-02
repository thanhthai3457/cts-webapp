import { useMemo } from "react";
import { Box } from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import type { CollectFeeOrder, BillingTimelineItem } from "@/api/billing";
import { formatCurrency } from "@/utils/formatCurrency";
import type { BaseColumn } from "../types";
import theme from "@/styles/theme";

export type FeeCollectionGridProps = {
  orders: CollectFeeOrder[];
  monthLabels: string[];
  baseColumns: BaseColumn[];
  renderBaseCell: (order: CollectFeeOrder, columnKey: string) => string;
  collectedLabel: string;
  needCollectLabel: string;
  debtLabel: string;
  pageSize?: number;
};

type GridRow = Record<string, string | number | null> & { __id: string };

const buildBillingMap = (billing?: BillingTimelineItem[]) => {
  return (billing ?? []).reduce((acc, item) => {
    const key = item.label || item.time;
    if (key) acc[key] = item;
    return acc;
  }, {} as Record<string, BillingTimelineItem>);
};

const FeeCollectionGrid = ({
  orders,
  monthLabels,
  baseColumns,
  renderBaseCell,
  collectedLabel,
  needCollectLabel,
  debtLabel,
  pageSize = 10,
}: FeeCollectionGridProps) => {
  const rows = useMemo<GridRow[]>(() => {
    return orders.map((order, index) => {
      const baseValues: Record<string, string> = {};
      baseColumns.forEach((col) => {
        baseValues[col.key] = renderBaseCell(order, col.key);
      });

      const billingMap = buildBillingMap(order.billing);
      const monthValues: Record<string, string> = {};
      monthLabels.forEach((label) => {
        const data = billingMap[label];
        monthValues[`need-${label}`] = formatCurrency(data?.monthlyPrice);
        monthValues[`collected-${label}`] = formatCurrency(data?.totalMTranAmount);
        monthValues[`debt-${label}`] = formatCurrency(data?.debt);
      });

      return {
        __id: String(order._id ?? order.orderCode ?? index),
        ...baseValues,
        ...monthValues,
      };
    });
  }, [orders, baseColumns, renderBaseCell, monthLabels]);

  const columns = useMemo<GridColDef[]>(() => {
    const baseCols: GridColDef[] = baseColumns.map((col) => ({
      field: col.key,
      headerName: col.label,
      minWidth: col.minWidth,
      flex: 1,
      sortable: false,
      filterable: false,
      headerAlign: "left",
      align: "left",
    }));

    const monthCols: GridColDef[] = [];
    monthLabels.forEach((label) => {
      monthCols.push(
        {
          field: `need-${label}`,
          headerName: `${needCollectLabel} (${label})`,
          minWidth: 140,
          sortable: false,
          filterable: false,
          align: "center",
          headerAlign: "center",
        },
        {
          field: `collected-${label}`,
          headerName: `${collectedLabel} (${label})`,
          minWidth: 140,
          sortable: false,
          filterable: false,
          align: "center",
          headerAlign: "center",
          renderCell: (params) => (
            <span style={{ color: theme.palette.success.main, fontWeight: 700 }}>
              {params.formattedValue as string}
            </span>
          ),
        },
        {
          field: `debt-${label}`,
          headerName: `${debtLabel} (${label})`,
          minWidth: 140,
          sortable: false,
          filterable: false,
          align: "center",
          headerAlign: "center",
          renderCell: (params) => (
            <span style={{ color: theme.warningColors.level3, fontWeight: 700 }}>
              {params.formattedValue as string}
            </span>
          ),
        }
      );
    });

    return [...baseCols, ...monthCols];
  }, [baseColumns, monthLabels, collectedLabel, needCollectLabel, debtLabel]);

  return (
    <Box sx={{ width: "100%" }}>
      <DataGrid
        autoHeight
        rows={rows}
        columns={columns}
        getRowId={(row) => row.__id}
        disableRowSelectionOnClick
        pageSizeOptions={[pageSize]}
        initialState={{
          pagination: { paginationModel: { pageSize } },
        }}
        sx={{
          border: 1,
          borderColor: "divider",
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: "grey.50",
            fontWeight: 700,
          },
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: 700,
          },
          "& .MuiDataGrid-cell": {
            fontWeight: 400,
            textTransform: "none",
          },
        }}
      />
    </Box>
  );
};

export default FeeCollectionGrid;
