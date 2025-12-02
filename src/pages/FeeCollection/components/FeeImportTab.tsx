import { useMemo, useRef, useState } from "react";
import { Alert, Box, Button, Paper, Stack, Typography } from "@mui/material";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { Download, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import * as XLSX from "xlsx";
import theme from "@/styles/theme";

type ImportColumn = {
  key: string;
  header: string;
  width?: number;
  type?: "number" | "string";
};

type ImportRow = Record<string, string | number> & { id: number };

type FeeImportTabProps = {
  columns: ImportColumn[];
  templateFileName: string;
  description: string;
};

const FeeImportTab = ({
  columns,
  templateFileName,
  description,
}: FeeImportTabProps) => {
  const { t } = useTranslation();
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [error, setError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const gridColumns = useMemo<GridColDef[]>(
    () =>
      columns.map((column) => ({
        field: column.key,
        headerName: column.header,
        minWidth: column.width ?? 160,
        flex: 1,
        // type: column.type === "number" ? "number" : "string",
        sortable: false,
        filterable: false,
      })),
    [columns]
  );

  const handleDownloadTemplate = () => {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet([columns.map((col) => col.header)]);
    worksheet["!cols"] = columns.map((col) => ({ wch: Math.max(12, (col.header ?? "").length + 2) }));

    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    XLSX.writeFile(workbook, templateFileName);
  };

  const parseWorksheet = (worksheet: XLSX.WorkSheet) => {
    const data = XLSX.utils.sheet_to_json<(string | number | null)[]>(worksheet, {
      header: 1,
    });

    if (!data.length) {
      return {
        rows: [],
        error: t("feeCollection.import.errors.emptyFile", "The sheet has no data."),
      };
    }

    const headers = (data[0] ?? []).map((cell) =>
      cell === null || cell === undefined ? "" : String(cell).trim()
    );
    const headerMap: Record<string, number> = {};
    headers.forEach((header, index) => {
      if (header) headerMap[header] = index;
    });

    const missingHeaders = columns
      .filter((col) => headerMap[col.header] === undefined)
      .map((col) => col.header);

    if (missingHeaders.length) {
      return {
        rows: [],
        error: t("feeCollection.import.errors.missingColumns", {
          defaultValue: "Missing required columns: {{columns}}",
          columns: missingHeaders.join(", "),
        }),
      };
    }

    const parsedRows: ImportRow[] = [];

    for (let i = 1; i < data.length; i += 1) {
      const row = data[i];
      if (!row || !row.length) continue;

      const parsedRow: ImportRow = { id: i } as ImportRow;
      let hasValue = false;

      columns.forEach((column) => {
        const value = row[headerMap[column.header]];
        let cleaned: string | number = "";

        if (value !== undefined && value !== null) {
          if (column.type === "number") {
            const numberValue =
              typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));
            cleaned = Number.isFinite(numberValue) ? numberValue : String(value).trim();
          } else {
            cleaned = typeof value === "string" ? value.trim() : String(value);
          }

          if (cleaned !== "" && cleaned !== null) {
            hasValue = true;
          }
        }

        parsedRow[column.key] = cleaned;
      });

      if (hasValue) {
        parsedRows.push(parsedRow);
      }
    }

    console.log('parsedRows', parsedRows)

    return { rows: parsedRows, error: "" };
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target?.result, { type: "binary" });
        const sheetName =
          workbook.SheetNames.find((name) => name.toLowerCase() === "data") ||
          workbook.SheetNames[0];
        const worksheet = sheetName ? workbook.Sheets[sheetName] : undefined;

        if (!worksheet) {
          setRows([]);
          setError(
            t("feeCollection.import.errors.sheetNotFound", "No worksheet found in the file.")
          );
          return;
        }

        const { rows: parsedRows, error: parsedError } = parseWorksheet(worksheet);
        setRows(parsedRows);
        setError(parsedError);
      } catch (err) {
        setRows([]);
        setError(
          t("feeCollection.import.errors.parse", {
            defaultValue: "Unable to read file: {{error}}",
            error: err instanceof Error ? err.message : String(err),
          })
        );
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <Stack spacing={2.5}>
      <Paper variant="outlined" sx={{ borderRadius: 2, p: { xs: 2, md: 3 } }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Typography variant="h6" fontWeight={700}>
            {t("feeCollection.import.title", "Import from Excel")}
          </Typography>
          <Button
            variant="outlined"
            startIcon={<Download size={16} />}
            onClick={handleDownloadTemplate}
            size="small"
          >
            {t("feeCollection.import.downloadTemplate", "Download template")}
          </Button>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {description}
        </Typography>

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ xs: "stretch", sm: "center" }}
        >
          <Button
            component="label"
            variant="contained"
            startIcon={<Upload size={18} />}
            sx={{ alignSelf: { xs: "stretch", sm: "flex-start" }, textTransform: "none" }}
          >
            {t("feeCollection.import.selectFile", "Choose file")}
            <input
              ref={fileInputRef}
              hidden
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
            />
          </Button>
          <Typography variant="body2" color="text.secondary">
            {t("feeCollection.import.supportedFormats", "Supported: .xlsx, .xls, .csv")}
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      <Paper variant="outlined" sx={{ borderRadius: 2, p: { xs: 2, md: 3 } }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
          {t("feeCollection.import.previewTitle", "Imported data")}
        </Typography>
        {rows.length ? (
          <DataGrid
            autoHeight
            rows={rows}
            columns={gridColumns}
            disableRowSelectionOnClick
            pageSizeOptions={[10]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            sx={{
              border: 1,
              borderColor: theme.palette.grey[300],
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "grey.50",
              },
              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: 700,
              },
            }}
          />
        ) : (
          <Box
            sx={{
              border: "1px dashed",
              borderColor: "divider",
              borderRadius: 1.5,
              p: 3,
              textAlign: "center",
              color: "text.secondary",
            }}
          >
            {t("feeCollection.import.empty", "No data imported yet. Please upload a file.")}
          </Box>
        )}
      </Paper>
    </Stack>
  );
};

export default FeeImportTab;
