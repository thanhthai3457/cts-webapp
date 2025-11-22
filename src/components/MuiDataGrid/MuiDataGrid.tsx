import { Box } from "@mui/material";
import {
  DataGrid,
  type GridColDef,
  type DataGridProps,
} from "@mui/x-data-grid";
import { viVN, enUS, jaJP } from "@mui/x-data-grid/locales";
import {
  useLanguageStore,
  type SupportedLanguage,
} from "../../store/useLanguageStore";

interface MuiDataGridProps<TData extends Record<string, any> = any>
  extends Omit<DataGridProps, "columns" | "rows"> {
  rows: TData[];
  columns: GridColDef<TData>[];
  height?: number | string;
}

// Map app language to MUI DataGrid locale
const getDataGridLocale = (language: SupportedLanguage) => {
  const localeMap = {
    vi: viVN,
    en: enUS,
    jp: jaJP,
  };
  return localeMap[language] || viVN;
};

const MuiDataGrid = <
  TData extends { _id?: string | number; id?: string | number }
>({
  rows,
  columns,
  height = 400,
  sx,
  getRowId,
  pageSizeOptions,
  initialState,
  pagination = true,
  ...restProps
}: MuiDataGridProps<TData>) => {
  const { language } = useLanguageStore();
  const locale = getDataGridLocale(language);
  const resolvedPageSizeOption = pageSizeOptions?.[0];
  const resolvedPageSize =
    typeof resolvedPageSizeOption === "number"
      ? resolvedPageSizeOption
      : resolvedPageSizeOption && typeof resolvedPageSizeOption === "object"
      ? resolvedPageSizeOption.value
      : 10;
  const defaultInitialState = initialState || {
    pagination: {
      paginationModel: {
        pageSize: resolvedPageSize,
      },
    },
  };

  const defaultSx = {
    border: 1,
    borderColor: "divider",
    "& .MuiDataGrid-cell": {
      borderBottom: 1,
      borderColor: "divider",
    },
    "& .MuiDataGrid-columnHeaders": {
      backgroundColor: "grey.50",
      borderBottom: 2,
      borderColor: "divider",
      fontWeight: 700,
    },
    "& .MuiDataGrid-columnHeaderTitle": {
      fontWeight: 700,
    },
    "& .MuiDataGrid-footerContainer": {
      borderTop: 2,
      borderColor: "divider",
    },
  };

  const combinedSx = sx
    ? Array.isArray(sx)
      ? [defaultSx, ...sx]
      : [defaultSx, sx]
    : defaultSx;

  return (
    <Box sx={{ width: "100%" }}>
      <DataGrid
        style={{
          minHeight: 350,
        }}
        rows={rows}
        columns={columns}
        getRowId={
          getRowId || ((row) => String(row._id ?? row.id ?? Math.random()))
        }
        pagination={pagination}
        pageSizeOptions={pageSizeOptions ?? [10, 20, 50]}
        initialState={defaultInitialState}
        disableRowSelectionOnClick
        localeText={locale.components.MuiDataGrid.defaultProps.localeText}
        sx={combinedSx}
        {...restProps}
      />
    </Box>
  );
};

export default MuiDataGrid;
