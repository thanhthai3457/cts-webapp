import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogContent,
  Grid,
  IconButton,
  MenuItem,
  Pagination,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { UploadCloud, Trash2, X } from "lucide-react";
import { useSupportPendingOrdersQuery } from "../../../api/orders/queries";
import {
  updateDraftOrder,
  type SupportDraftOrder,
  type SupportDraftOrderItem,
} from "../../../api/orders";
import { isApiError } from "../../../api/core/errors";
import { useSalesQuery } from "../../../api/account/queries";
import type { SaleAccount } from "../../../api/account";
import {
  DATA_SIM_V2,
  MY050_OPTIONS,
  CTS_VN_OPTIONS,
  INITIAL_OPTIONS,
  CALL_OPTION_PLANS,
  PRODUCT_TYPE_OPTIONS,
  DATA_PRODUCT,
  DELIVERY_TIME_OPTIONS,
  RETURN_PRODUCT_OPTIONS,
  PROMOTION_CODE_OPTIONS,
  DEALING_CHANNEL_OPTIONS,
  DELIVERY_METHOD_OPTIONS,
  REGISTRATION_TYPE_OPTIONS,
} from "@/store/feDatabase";
import { Notification } from "../../../components/feedback/Notification";
import ConfirmDialog from "../../../components/ConfirmDialog";
import { LinearFetchIndicator } from "../../../components/feedback/LinearFetchIndicator";
import {
  useLanguageStore,
  type SupportedLanguage,
} from "../../../store/useLanguageStore";
import { TFunction } from "i18next";

const rawS3BaseUrl = import.meta.env.VITE_S3_BASE_URL ?? "";
const s3BaseUrl = rawS3BaseUrl ? rawS3BaseUrl.replace(/\/$/, "") : "";

const buildS3Url = (key: string) => {
  if (!key) return "";
  if (key.startsWith("http")) return key;
  if (s3BaseUrl) return `${s3BaseUrl}/${key.replace(/^\/+/, "")}`;
  return key;
};

const SUPPORT_DRAFTS_PAGE_SIZE = 5;

type CommonInfoFormValues = {
  ctsvn: string;
  saleId: string;
  affiliateNumber: string;
  cost: string;
  startCollectFee: string;
  address: string;
  customerPhoneNumber: string;
  mbd: string;
  receiveDate: string;
  deliveryTime: string;
  initial: string;
  dealingChannel: string;
  customerContactInformation: string;
  debt: string;
  smartpitCode: string;
  my050: string;
  my050Other: string;
  returnFormerProduct: string;
  returnFormerProductOther: string;
  addressImage: string | null;
  addressImageFile: File | null;
  billFiles: File[];
};

type OrderEntryFormValues = {
  orderCode: string;
  customerName: string;
  registrationType: string;
  productType: string;
  productPackageId: string;
  simDcmPlanId: string;
  callOptionId: string;
  activeDate: string;
  simExpiration: string;
  codPayment: string;
  deliveryMethod: string;
  zairyuCardFiles: File[];
  notice: string;
  simExpirationPhone: string;
  totalStartPayment: string;
  monthlyFee: string;
  promotionCode: string;
  promotionCodeOther: string;
};

type NewSupportSaleFormValues = {
  common: CommonInfoFormValues;
  orders: OrderEntryFormValues[];
};

type CommonFieldKey = keyof CommonInfoFormValues;
type OrderFieldKey = keyof Omit<
  OrderEntryFormValues,
  "orderCode" | "zairyuCardFiles" | "promotionCodeOther"
>;

type OrderFieldConfig = {
  key: OrderFieldKey;
  type?: "text" | "select" | "number" | "date" | "textarea";
  label: string;
};

type NotificationPayload = {
  message: string;
  severity: "success" | "error" | "info";
};
type TranslateFn = TFunction<"translation", undefined>;

const GRID_ITEM_PROPS = { xs: 12, sm: 6, md: 4, lg: 3 } as const;
const WIDE_GRID_ITEM_PROPS = { xs: 12, sm: 12, md: 6, lg: 4 } as const;
const MAX_UPLOAD_FILES = 5;

type ExistingImage = {
  key: string;
  url: string;
};

type RemovedImagesState = {
  addressImage: string | null;
  billImages: string[];
  zairyuCards: Record<string, string[]>;
};

const createRemovedImagesState = (): RemovedImagesState => ({
  addressImage: null,
  billImages: [],
  zairyuCards: {},
});

const appendUnique = <T,>(list: T[], value: T): T[] =>
  list.includes(value) ? list : [...list, value];

const extractKeyFromUrl = (url?: string | null): string => {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname.replace(/^\/+/, "");
    return pathname || url;
  } catch {
    return url;
  }
};

const pairImageEntries = (
  keys?: Array<string | null | undefined>,
  urls?: Array<string | null | undefined>
): ExistingImage[] => {
  const sourceKeys = keys ?? [];
  const sourceUrls = urls ?? [];
  const max = Math.max(sourceKeys.length, sourceUrls.length);
  if (!max) return [];

  const entries: ExistingImage[] = [];
  for (let index = 0; index < max; index += 1) {
    const rawKey = sourceKeys[index];
    const rawUrl = sourceUrls[index];
    if (!rawKey && !rawUrl) continue;

    const url = rawUrl || buildS3Url(rawKey ?? "");
    if (!url) continue;
    const resolvedKey = rawKey || extractKeyFromUrl(url);
    if (!resolvedKey) continue;
    entries.push({ key: resolvedKey, url });
  }
  return entries;
};

const createSingleImageEntry = (
  key?: string | null,
  urlCandidate?: string | null
): ExistingImage | null => {
  if (!key && !urlCandidate) return null;
  const url = urlCandidate || buildS3Url(key ?? "");
  if (!url) return null;
  const resolvedKey = key || extractKeyFromUrl(url);
  if (!resolvedKey) return null;
  return { key: resolvedKey, url };
};

const toDateInputValue = (value?: string | number | null): string => {
  if (!value && value !== 0) return "";
  if (typeof value === "number") {
    const iso = new Date(value).toISOString();
    return iso.slice(0, 10);
  }
  if (typeof value === "string") {
    const [date] = value.split("T");
    return date ?? value;
  }
  return "";
};

const resolveOrderCode = (
  order?: { orderCode?: string | null; _id?: string | number } | null,
  fallbackIndex?: number
): string => {
  if (!order) return fallbackIndex != null ? String(fallbackIndex) : "";
  if (order.orderCode) return order.orderCode;
  if (order._id != null) return String(order._id);
  if (fallbackIndex != null) return String(fallbackIndex);
  return "";
};

const createCommonDefaults = (
  draft?: SupportDraftOrder | null
): CommonInfoFormValues => ({
  ctsvn: draft?.ctsvn ?? "",
  saleId: draft?.saleId ?? "",
  affiliateNumber: draft?.affiliateNumber ?? "",
  cost: draft?.cost != null ? String(draft.cost) : "",
  startCollectFee: toDateInputValue(
    draft?.startCollectFee as string | number | null
  ),
  address: draft?.address ?? "",
  customerPhoneNumber: draft?.customerPhoneNumber ?? "",
  mbd: draft?.mbd ?? "",
  receiveDate: toDateInputValue(draft?.receiveDate ?? null),
  deliveryTime: draft?.deliveryTime ?? "",
  initial: draft?.initial ?? "",
  dealingChannel: draft?.dealingChannel ?? "",
  customerContactInformation: draft?.customerContactInformation ?? "",
  debt: draft?.debt != null ? String(draft.debt) : "",
  smartpitCode: draft?.smartpitCode ?? "",
  my050: draft?.my050 ?? "",
  my050Other: "",
  returnFormerProduct: draft?.returnFormerProduct ?? "",
  returnFormerProductOther: "",
  addressImage: draft?.addressImageKey ?? null,
  addressImageFile: null,
  billFiles: [],
});

const createOrderDefaults = (
  detail: SupportDraftOrderItem
): OrderEntryFormValues => ({
  orderCode: resolveOrderCode(detail),
  customerName: detail.customerName ?? "",
  registrationType: detail.registrationType ?? "",
  productType: detail.productType ?? "",
  productPackageId: detail.productPackageId ?? "",
  simDcmPlanId: detail.simDcmPlanId ?? "",
  callOptionId: detail.callOptionId ?? "",
  activeDate: toDateInputValue(detail.activeDate),
  simExpiration: toDateInputValue(detail.simExpiration),
  codPayment: detail.codPayment != null ? String(detail.codPayment) : "",
  deliveryMethod: detail.deliveryMethod ?? "",
  zairyuCardFiles: [],
  notice: detail.notice ?? "",
  simExpirationPhone: detail.simExpirationNumber ?? "",
  totalStartPayment:
    detail.totalStartPayment != null ? String(detail.totalStartPayment) : "",
  monthlyFee: detail.monthlyFee != null ? String(detail.monthlyFee) : "",
  promotionCode: detail.promotionCode ?? "",
  promotionCodeOther: "",
});

const resolveCallOptionLabel = (
  language: SupportedLanguage,
  optionId: string
): string => {
  const option = CALL_OPTION_PLANS.find((item) => item._id === optionId);
  if (!option) return "";
  if (language === "en") return option.saleEnDisplay;
  if (language === "jp") return option.supportDisplay;
  return option.saleViDisplay;
};

const FileUploadField = ({
  label,
  disabled,
  helperText,
  multiple = true,
  onFilesSelected,
}: {
  label: string;
  disabled: boolean;
  helperText?: string;
  multiple?: boolean;
  onFilesSelected: (files: File[]) => void;
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    onFilesSelected(files);
    event.target.value = "";
  };

  return (
    <Stack spacing={0.5}>
      <Button
        variant="outlined"
        component="label"
        startIcon={<UploadCloud size={18} />}
        disabled={disabled}
        sx={{ width: "fit-content" }}
      >
        {label}
        <input type="file" hidden multiple={multiple} onChange={handleChange} />
      </Button>
      {helperText && (
        <Typography variant="caption" color="text.secondary">
          {helperText}
        </Typography>
      )}
    </Stack>
  );
};

const ImagePreviewDialog = ({
  open,
  url,
  onClose,
}: {
  open: boolean;
  url: string;
  onClose: () => void;
}) => (
  <Dialog open={open} onClose={onClose} fullScreen>
    <DialogContent sx={{ bgcolor: "black", p: 0 }}>
      <Box
        component="img"
        src={url}
        alt="preview"
        // onError={(event) => {
        //   (event.currentTarget as HTMLImageElement).src =
        //     'https://via.placeholder.com/800x450?text=Preview'
        // }}
        sx={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          bgcolor: "black",
        }}
      />
      <IconButton
        sx={{ position: "absolute", top: 16, right: 16, color: "white" }}
        onClick={onClose}
        size="large"
      >
        <X size={24} />
      </IconButton>
    </DialogContent>
  </Dialog>
);

const useFilePreviews = (files?: File[]) => {
  const previews = useMemo(() => {
    if (!files?.length) return [];
    return files.map((file, index) => ({
      id: `${file.name}-${file.lastModified}-${index}`,
      url: URL.createObjectURL(file),
      index,
    }));
  }, [files]);

  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [previews]);

  return previews;
};

type ImageTileProps = {
  url: string;
  disabled?: boolean;
  onRemove?: () => void;
  onPreview?: () => void;
};

const ImageTile = ({ url, disabled, onRemove, onPreview }: ImageTileProps) => {
  return (
    <Box
      sx={{
        width: 200,
        aspectRatio: "16 / 9",
        borderRadius: 1.5,
        border: "1px solid",
        borderColor: "divider",
        overflow: "hidden",
        position: "relative",
        bgcolor: "background.paper",
        flexShrink: 0,
        cursor: onPreview ? "pointer" : "default",
      }}
      onClick={() => onPreview?.()}
    >
      <Box
        component="img"
        src={url}
        alt="thumbnail"
        sx={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
      {onRemove && (
        <IconButton
          size="small"
          color="error"
          sx={{
            position: "absolute",
            top: 4,
            right: 4,
            bgcolor: "rgba(255,255,255,0.9)",
            "&:hover": { bgcolor: "rgba(255,255,255,1)" },
          }}
          onClick={(event) => {
            event.stopPropagation();
            if (!disabled) onRemove();
          }}
          disabled={disabled}
        >
          <Trash2 size={16} />
        </IconButton>
      )}
    </Box>
  );
};

type ImageZoneProps = {
  existing?: ExistingImage[];
  uploads?: File[];
  disabled?: boolean;
  emptyText?: string;
  onRemoveExisting?: (key: string) => void;
  onRemoveUpload?: (index: number) => void;
  onPreview?: (url: string) => void;
};

const ImageZone = ({
  existing = [],
  uploads = [],
  disabled,
  emptyText,
  onRemoveExisting,
  onRemoveUpload,
  onPreview,
}: ImageZoneProps) => {
  const uploadPreviews = useFilePreviews(uploads);

  const hasImages = existing.length > 0 || uploadPreviews.length > 0;

  if (!hasImages && !emptyText) return null;

  return hasImages ? (
    <Stack direction="row" spacing={1.5} flexWrap="wrap">
      {existing.map((item) => (
        <ImageTile
          key={item.key}
          url={item.url}
          disabled={disabled}
          onRemove={
            onRemoveExisting ? () => onRemoveExisting(item.key) : undefined
          }
          onPreview={() => onPreview?.(item.url)}
        />
      ))}
      {uploadPreviews.map((preview) => (
        <ImageTile
          key={preview.id}
          url={preview.url}
          disabled={disabled}
          onRemove={
            onRemoveUpload ? () => onRemoveUpload(preview.index) : undefined
          }
          onPreview={() => onPreview?.(preview.url)}
        />
      ))}
    </Stack>
  ) : (
    <Typography variant="body2" color="text.secondary">
      {emptyText}
    </Typography>
  );
};

export const SupportSale = () => {
  const { t } = useTranslation();
  const language = useLanguageStore((state) => state.language);

  const {
    data: supportPendingOrders,
    isLoading,
    isError,
    error,
    isFetching,
    refetch,
  } = useSupportPendingOrdersQuery();

  const draftOrders = supportPendingOrders?.data ?? [];

  const [visibleDrafts, setVisibleDrafts] =
    useState<SupportDraftOrder[]>(draftOrders);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setVisibleDrafts(draftOrders);
    setCurrentPage(1);
  }, [draftOrders]);

  const totalPages = Math.ceil(visibleDrafts.length / SUPPORT_DRAFTS_PAGE_SIZE);

  useEffect(() => {
    if (!totalPages) {
      setCurrentPage(1);
      return;
    }
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedDrafts = useMemo(() => {
    if (!visibleDrafts.length) return [];
    const startIndex = (currentPage - 1) * SUPPORT_DRAFTS_PAGE_SIZE;
    return visibleDrafts.slice(
      startIndex,
      startIndex + SUPPORT_DRAFTS_PAGE_SIZE
    );
  }, [visibleDrafts, currentPage]);

  const hasDrafts = visibleDrafts.length > 0;

  const handlePageChange = useCallback(
    (_event: ChangeEvent<unknown>, page: number) => {
      if (!hasDrafts) return;
      setCurrentPage(page);
    },
    [hasDrafts]
  );

  const paginationCount = Math.max(1, totalPages || 1);
  const paginationPage = hasDrafts ? currentPage : 1;

  const handleDraftProcessed = useCallback(
    (draftId: string) => {
      setVisibleDrafts((prev) =>
        prev.filter(
          (draft) => String(draft._id ?? draft.draftOrderCode ?? "") !== draftId
        )
      );
      refetch();
    },
    [refetch]
  );

  const {
    data: sales = [],
    isLoading: isSalesLoading,
    isError: isSalesError,
  } = useSalesQuery<SaleAccount[]>();

  const [notification, setNotification] = useState<
    { open: boolean } & NotificationPayload
  >({
    open: false,
    message: "",
    severity: "info",
  });

  const handleNotify = useCallback((payload: NotificationPayload) => {
    setNotification({ open: true, ...payload });
  }, []);

  const handleCloseNotification = () => {
    setNotification((prev) => ({ ...prev, open: false }));
  };

  return (
    <Stack spacing={3}>
      <LinearFetchIndicator active={isFetching && !isLoading} />
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <Button
          variant="outlined"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          {t("supportSale.actions.refresh")}
        </Button>
      </Stack>

      {isError && (
        <Alert severity="error">
          {error instanceof Error
            ? error.message
            : t("supportSale.errors.fetchOrders")}
        </Alert>
      )}

      {isSalesError && (
        <Alert severity="error">{t("supportSale.errors.salesFetch")}</Alert>
      )}

      {!paginatedDrafts.length && !isLoading ? (
        <Typography color="text.secondary" textAlign="center">
          {t("supportSale.common.noDrafts")}
        </Typography>
      ) : (
        <Stack spacing={3}>
          {paginatedDrafts.map((draft) => (
            <DraftOrderCard
              key={String(draft._id ?? draft.draftOrderCode)}
              draft={draft}
              sales={sales}
              isSalesLoading={isSalesLoading}
              language={language}
              t={t}
              onNotify={handleNotify}
              onDraftProcessed={handleDraftProcessed}
            />
          ))}
        </Stack>
      )}

      <Stack
        direction="row"
        justifyContent="center"
        sx={{
          mt: 2,
          pointerEvents: hasDrafts ? "auto" : "none",
          opacity: hasDrafts ? 1 : 0.6,
        }}
      >
        <Pagination
          count={paginationCount}
          page={paginationPage}
          onChange={handlePageChange}
          color="primary"
          shape="rounded"
          showFirstButton
          showLastButton
          siblingCount={1}
          boundaryCount={1}
        />
      </Stack>

      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={handleCloseNotification}
      />
    </Stack>
  );
};

type DraftOrderCardProps = {
  draft: SupportDraftOrder;
  sales: SaleAccount[];
  isSalesLoading: boolean;
  language: SupportedLanguage;
  t: TranslateFn;
  onNotify: (payload: NotificationPayload) => void;
  onDraftProcessed: (draftId: string) => void;
};

const DraftOrderCard = ({
  draft,
  sales,
  isSalesLoading,
  language,
  t,
  onNotify,
  onDraftProcessed,
}: DraftOrderCardProps) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const initialAddressImageRef = useRef<ExistingImage | null>(
    createSingleImageEntry(draft.addressImageKey, draft.addressImageUrl)
  );
  const [existingAddressImage, setExistingAddressImage] =
    useState<ExistingImage | null>(initialAddressImageRef.current);
  const initialBillImagesRef = useRef<ExistingImage[]>(
    pairImageEntries(draft.billImageKeys, draft.billImageUrls)
  );
  const [existingBillImages, setExistingBillImages] = useState<ExistingImage[]>(
    initialBillImagesRef.current
  );
  const [existingZairyu, setExistingZairyu] = useState<
    Record<string, ExistingImage[]>
  >({});
  const initialZairyuRef = useRef<Record<string, ExistingImage[]>>({});
  const [removedImages, setRemovedImages] = useState<RemovedImagesState>(
    createRemovedImagesState
  );
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSaveConfirmOpen, setIsSaveConfirmOpen] = useState(false);

  const form = useForm<NewSupportSaleFormValues>({
    mode: "onChange",
    defaultValues: {
      common: createCommonDefaults(draft),
      orders: [],
    },
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    register,
    getValues,
    formState: { isDirty },
  } = form;

  const watchedOrders = useWatch({ control, name: "orders" }) ?? [];
  const billFiles = useWatch({ control, name: "common.billFiles" }) ?? [];
  const addressImageFile = useWatch({
    control,
    name: "common.addressImageFile",
  }) as File | null;
  const handleAddressImageUpload = (files: File[]) => {
    const file = files[0] ?? null;
    if (file) {
      if (existingAddressImage) {
        setRemovedImages((prev) => ({
          ...prev,
          addressImage: existingAddressImage.key,
        }));
        setExistingAddressImage(null);
      }
      setValue("common.addressImage", null, { shouldDirty: true });
    }
    setValue("common.addressImageFile", file ?? null, { shouldDirty: true });
  };

  const handleRemoveAddressUpload = () => {
    setValue("common.addressImageFile", null, { shouldDirty: true });
  };

  const handleCommonBillUpload = (files: File[]) => {
    const next = [...billFiles, ...files].slice(0, MAX_UPLOAD_FILES);
    setValue("common.billFiles", next, { shouldDirty: true });
  };

  const handleRemoveCommonBill = (index: number) => {
    const next = billFiles.filter((_, fileIndex) => fileIndex !== index);
    setValue("common.billFiles", next, { shouldDirty: true });
  };

  const handleRemoveExistingAddressImage = () => {
    if (!existingAddressImage) return;
    setExistingAddressImage(null);
    setRemovedImages((prev) => ({
      ...prev,
      addressImage: existingAddressImage.key,
    }));
    setValue("common.addressImage", null, { shouldDirty: true });
  };

  const handleRemoveExistingBillImage = (key: string) => {
    setExistingBillImages((prev) => prev.filter((item) => item.key !== key));
    setRemovedImages((prev) => ({
      ...prev,
      billImages: appendUnique(prev.billImages, key),
    }));
  };

  const handleRemoveExistingZairyu = (orderCode: string, key: string) => {
    setExistingZairyu((prev) => {
      const current = prev[orderCode] ?? [];
      return {
        ...prev,
        [orderCode]: current.filter((item) => item.key !== key),
      };
    });
    setRemovedImages((prev) => ({
      ...prev,
      zairyuCards: {
        ...prev.zairyuCards,
        [orderCode]: appendUnique(prev.zairyuCards[orderCode] ?? [], key),
      },
    }));
  };

  useEffect(() => {
    const nextAddressImage = createSingleImageEntry(
      draft.addressImageKey,
      draft.addressImageUrl
    );
    initialAddressImageRef.current = nextAddressImage;
    setExistingAddressImage(nextAddressImage);

    const nextBillImages = pairImageEntries(
      draft.billImageKeys,
      draft.billImageUrls
    );
    initialBillImagesRef.current = nextBillImages;
    setExistingBillImages(nextBillImages);
  }, [draft]);

  useEffect(() => {
    setIsFetchingDetails(true);
    const details = (draft.orders ?? []) as SupportDraftOrderItem[];

    const zairyuMap: Record<string, ExistingImage[]> = {};
    details.forEach((detail, index) => {
      const code = resolveOrderCode(detail, index + 1);
      if (!code) return;
      zairyuMap[code] = pairImageEntries(
        detail.zairyuCardKeys,
        detail.zairyuCardUrls
      );
    });

    initialZairyuRef.current = zairyuMap;
    setExistingZairyu(zairyuMap);
    setRemovedImages(createRemovedImagesState());

    reset({
      common: createCommonDefaults(draft),
      orders: details.map((detail) => createOrderDefaults(detail)),
    });

    setIsFetchingDetails(false);
  }, [draft, reset]);

  const selectPlaceholder = t("supportSale.options.selectPlaceholder");

  const orderFieldConfigMap: Record<OrderFieldKey, OrderFieldConfig> = {
    registrationType: {
      key: "registrationType",
      label: t("supportSale.fields.registrationType"),
      type: "select",
    },
    productType: {
      key: "productType",
      label: t("supportSale.fields.productType"),
      type: "select",
    },
    customerName: {
      key: "customerName",
      label: t("supportSale.fields.customerName"),
      type: "text",
    },
    productPackageId: {
      key: "productPackageId",
      label: t("supportSale.fields.productPackage"),
      type: "select",
    },
    simDcmPlanId: {
      key: "simDcmPlanId",
      label: t("supportSale.fields.simDcmPlan"),
      type: "select",
    },
    callOptionId: {
      key: "callOptionId",
      label: t("supportSale.fields.callOption"),
      type: "select",
    },
    activeDate: {
      key: "activeDate",
      label: t("supportSale.fields.activeDate"),
      type: "date",
    },
    simExpiration: {
      key: "simExpiration",
      label: t("supportSale.fields.simExpiryDate"),
      type: "date",
    },
    deliveryMethod: {
      key: "deliveryMethod",
      label: t("supportSale.fields.deliveryMethod"),
      type: "select",
    },
    codPayment: {
      key: "codPayment",
      label: t("supportSale.fields.codPayment"),
      type: "number",
    },
    notice: {
      key: "notice",
      label: t("supportSale.fields.note"),
      type: "textarea",
    },
    simExpirationPhone: {
      key: "simExpirationPhone",
      label: t("supportSale.fields.expiredSimPhone") ?? "SĐT sim hết hạn",
      type: "text",
    },
    totalStartPayment: {
      key: "totalStartPayment",
      label: t("supportSale.fields.totalStartPayment"),
      type: "number",
    },
    monthlyFee: {
      key: "monthlyFee",
      label: t("supportSale.fields.monthlyFee"),
      type: "number",
    },
    promotionCode: {
      key: "promotionCode",
      label: t("supportSale.fields.promotionCode"),
      type: "select",
    },
  };

  type LayoutItem =
    | { type: "zairyu" }
    | { type: "common"; field: CommonFieldKey }
    | { type: "perOrder"; field: OrderFieldKey }
    | { type: "special"; field: "bill" };

  const layoutSequence: LayoutItem[] = [
    { type: "zairyu" },
    { type: "common", field: "ctsvn" },
    { type: "common", field: "saleId" },
    { type: "common", field: "affiliateNumber" },
    { type: "common", field: "cost" },
    { type: "common", field: "startCollectFee" },
    { type: "perOrder", field: "registrationType" },
    { type: "perOrder", field: "productType" },
    { type: "perOrder", field: "customerName" },
    { type: "common", field: "mbd" },
    { type: "common", field: "address" },
    { type: "common", field: "customerPhoneNumber" },
    { type: "perOrder", field: "productPackageId" },
    { type: "perOrder", field: "simDcmPlanId" },
    { type: "perOrder", field: "callOptionId" },
    { type: "perOrder", field: "activeDate" },
    { type: "perOrder", field: "simExpiration" },
    { type: "common", field: "receiveDate" },
    { type: "perOrder", field: "deliveryMethod" },
    { type: "perOrder", field: "codPayment" },
    { type: "common", field: "deliveryTime" },
    { type: "perOrder", field: "notice" },
    { type: "perOrder", field: "simExpirationPhone" },
    { type: "perOrder", field: "totalStartPayment" },
    { type: "perOrder", field: "monthlyFee" },
    { type: "common", field: "initial" },
    { type: "common", field: "debt" },
    { type: "special", field: "bill" },
    { type: "common", field: "smartpitCode" },
    { type: "common", field: "dealingChannel" },
    { type: "common", field: "customerContactInformation" },
    { type: "common", field: "my050" },
    { type: "common", field: "returnFormerProduct" },
    { type: "perOrder", field: "promotionCode" },
  ];

  const renderCommonField = (fieldKey: CommonFieldKey) => {
    if (fieldKey === "billFiles") return null;
    const name = `common.${fieldKey}` as const;
    const gridKey = `common-${fieldKey}`;

    return (
      <Grid size={GRID_ITEM_PROPS} key={gridKey}>
        <Controller
          control={control}
          name={name}
          render={({ field }) => {
            switch (fieldKey) {
              case "ctsvn":
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t("supportSale.fields.ctsVn")}
                  >
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {CTS_VN_OPTIONS.map((option) => (
                      <MenuItem key={option._id} value={option._id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              case "saleId":
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t("supportSale.fields.sale")}
                    disabled={isSalesLoading}
                  >
                    <MenuItem value="">
                      <em>
                        {isSalesLoading
                          ? t("supportSale.actions.loading")
                          : selectPlaceholder}
                      </em>
                    </MenuItem>
                    {sales.map((sale) => (
                      <MenuItem key={sale._id} value={sale._id}>
                        {sale.name ?? sale.username ?? sale._id}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              case "affiliateNumber":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t("supportSale.fields.affiliateNumber")}
                  />
                );
              case "cost":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t("supportSale.fields.cost")}
                  />
                );
              case "startCollectFee":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="date"
                    label={t("supportSale.fields.startCollectFee")}
                    InputLabelProps={{ shrink: true }}
                  />
                );
              case "customerPhoneNumber":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t("supportSale.fields.phoneNumber")}
                  />
                );
              case "mbd":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t("supportSale.fields.postalCode")}
                  />
                );
              case "address":
                return (
                  <Stack spacing={1}>
                    <TextField
                      {...field}
                      fullWidth
                      label={t("supportSale.fields.address")}
                    />
                    <FileUploadField
                      label={t("supportSale.actions.uploadAddressImage", {
                        defaultValue: "Upload address image",
                      })}
                      helperText={t("supportSale.common.addressImageHelper", {
                        defaultValue: "Add latest proof of address if needed",
                      })}
                      disabled={false}
                      multiple={false}
                      onFilesSelected={handleAddressImageUpload}
                    />
                    <ImageZone
                      existing={
                        existingAddressImage ? [existingAddressImage] : []
                      }
                      uploads={addressImageFile ? [addressImageFile] : []}
                      emptyText={t("supportSale.common.noFiles")}
                      onRemoveExisting={handleRemoveExistingAddressImage}
                      onRemoveUpload={() => handleRemoveAddressUpload()}
                      onPreview={(url) => setPreviewUrl(url)}
                    />
                  </Stack>
                );
              case "receiveDate":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="date"
                    label={t("supportSale.fields.receiveDate")}
                    InputLabelProps={{ shrink: true }}
                  />
                );
              case "deliveryTime":
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t("supportSale.fields.deliveryTime")}
                  >
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {DELIVERY_TIME_OPTIONS.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              case "initial":
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t("supportSale.fields.initial")}
                  >
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {INITIAL_OPTIONS.map((option) => (
                      <MenuItem key={option} value={option}>
                        {option}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              case "debt":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    type="number"
                    label={t("supportSale.fields.debtAmount")}
                  />
                );
              case "smartpitCode":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t("supportSale.fields.smartpitCode")}
                  />
                );
              case "dealingChannel":
                return (
                  <TextField
                    {...field}
                    select
                    fullWidth
                    label={t("supportSale.fields.dealingChannel")}
                  >
                    <MenuItem value="">
                      <em>{selectPlaceholder}</em>
                    </MenuItem>
                    {DEALING_CHANNEL_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              case "customerContactInformation":
                return (
                  <TextField
                    {...field}
                    fullWidth
                    label={t("supportSale.fields.customerContactInformation")}
                  />
                );
              case "my050":
                return (
                  <Stack spacing={0.5}>
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label={t("supportSale.fields.my050")}
                    >
                      <MenuItem value="">
                        <em>{selectPlaceholder}</em>
                      </MenuItem>
                      {MY050_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {t(option.labelKey)}
                        </MenuItem>
                      ))}
                    </TextField>
                    {field.value === "other" && (
                      <Controller
                        control={control}
                        name="common.my050Other"
                        render={({ field: otherField }) => (
                          <TextField
                            {...otherField}
                            variant="standard"
                            fullWidth
                            label={t("supportSale.fields.my050Other")}
                          />
                        )}
                      />
                    )}
                  </Stack>
                );
              case "returnFormerProduct":
                return (
                  <Stack spacing={0.5}>
                    <TextField
                      {...field}
                      select
                      fullWidth
                      label={t("supportSale.fields.returnOldProduct")}
                    >
                      <MenuItem value="">
                        <em>{selectPlaceholder}</em>
                      </MenuItem>
                      {RETURN_PRODUCT_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {t(option.labelKey)}
                        </MenuItem>
                      ))}
                    </TextField>
                    {field.value === "other" && (
                      <Controller
                        control={control}
                        name="common.returnFormerProductOther"
                        render={({ field: otherField }) => (
                          <TextField
                            {...otherField}
                            variant="standard"
                            fullWidth
                            label={t(
                              "supportSale.fields.returnOldProductOther"
                            )}
                          />
                        )}
                      />
                    )}
                  </Stack>
                );
              default:
                return <TextField {...field} fullWidth />;
            }
          }}
        />
      </Grid>
    );
  };

  const renderPerOrderField = (fieldKey: OrderFieldKey) => {
    if (!watchedOrders.length) return null;
    const config = orderFieldConfigMap[fieldKey];
    if (!config) return null;
    return (
      <Stack spacing={1.5} key={`per-${fieldKey}`}>
        <Typography variant="subtitle2" fontWeight={600}>
          {config.label}
        </Typography>
        <Grid container spacing={2}>
          {watchedOrders.map((order, index) => (
            <Grid
              key={`${order.orderCode || index}-${fieldKey}`}
              size={
                config.key === "notice" ? WIDE_GRID_ITEM_PROPS : GRID_ITEM_PROPS
              }
            >
              <Stack spacing={0.75}>
                <input
                  type="hidden"
                  {...register(`orders.${index}.orderCode` as const)}
                  defaultValue={order.orderCode}
                />
                <Controller
                  control={control}
                  name={`orders.${index}.${fieldKey}` as const}
                  render={({ field }) => {
                    const commonProps = {
                      ...field,
                      fullWidth: true,
                      size: "small" as const,
                      label:
                        order.orderCode || t("supportSale.common.placeholder"),
                    };
                    switch (fieldKey) {
                      case "registrationType":
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {REGISTRATION_TYPE_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {t(option.labelKey)}
                              </MenuItem>
                            ))}
                          </TextField>
                        );
                      case "productType":
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {PRODUCT_TYPE_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {t(option.labelKey)}
                              </MenuItem>
                            ))}
                          </TextField>
                        );
                      case "productPackageId":
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {DATA_PRODUCT.map((option) => (
                              <MenuItem key={option._id} value={option._id}>
                                {option.name}
                              </MenuItem>
                            ))}
                          </TextField>
                        );
                      case "simDcmPlanId":
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {DATA_SIM_V2.map((option) => (
                              <MenuItem key={option._id} value={option._id}>
                                {option.supportDisplay}
                              </MenuItem>
                            ))}
                          </TextField>
                        );
                      case "callOptionId":
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {CALL_OPTION_PLANS.map((option) => (
                              <MenuItem key={option._id} value={option._id}>
                                {resolveCallOptionLabel(language, option._id)}
                              </MenuItem>
                            ))}
                          </TextField>
                        );
                      case "deliveryMethod":
                        return (
                          <TextField {...commonProps} select>
                            <MenuItem value="">
                              <em>{selectPlaceholder}</em>
                            </MenuItem>
                            {DELIVERY_METHOD_OPTIONS.map((option) => (
                              <MenuItem key={option.value} value={option.value}>
                                {option.labels[language] ?? option.labels.vi}
                              </MenuItem>
                            ))}
                          </TextField>
                        );
                      case "promotionCode":
                        return (
                          <Stack spacing={0.5}>
                            <TextField {...commonProps} select>
                              <MenuItem value="">
                                <em>{selectPlaceholder}</em>
                              </MenuItem>
                              {PROMOTION_CODE_OPTIONS.map((option) => (
                                <MenuItem
                                  key={option.value}
                                  value={option.value}
                                >
                                  {t(option.labelKey)}
                                </MenuItem>
                              ))}
                            </TextField>
                            {field.value === "other" && (
                              <Controller
                                control={control}
                                name={
                                  `orders.${index}.promotionCodeOther` as const
                                }
                                render={({ field: otherField }) => (
                                  <TextField
                                    {...otherField}
                                    variant="standard"
                                    fullWidth
                                    label={t(
                                      "supportSale.fields.promotionCodeOther"
                                    )}
                                  />
                                )}
                              />
                            )}
                          </Stack>
                        );
                      case "notice":
                        return (
                          <TextField {...commonProps} multiline minRows={3} />
                        );
                      case "activeDate":
                      case "simExpiration":
                        return (
                          <TextField
                            {...commonProps}
                            type="date"
                            InputLabelProps={{ shrink: true }}
                          />
                        );
                      case "codPayment":
                      case "totalStartPayment":
                      case "monthlyFee":
                        return <TextField {...commonProps} type="number" />;
                      default:
                        return <TextField {...commonProps} />;
                    }
                  }}
                />
              </Stack>
            </Grid>
          ))}
        </Grid>
      </Stack>
    );
  };

  const renderZairyuSection = () => {
    if (!watchedOrders.length) return null;
    return (
      <Stack spacing={1.5} key="zairyu-section">
        <Typography variant="subtitle2" fontWeight={600}>
          {t("supportSale.fields.zairyu")}
        </Typography>
        {watchedOrders.map((order, index) => {
          const code = order.orderCode || String(index + 1);
          return (
            <Paper
              key={`${code}-zairyu`}
              variant="outlined"
              sx={{ p: 2, borderRadius: 2 }}
            >
              <Stack spacing={1.5}>
                <Typography variant="body2" fontWeight={700}>
                  {code}
                </Typography>
                <FileUploadField
                  label={t("supportSale.actions.uploadZairyu")}
                  helperText={t("supportSale.fields.zairyuHelper")}
                  disabled={isFetchingDetails}
                  onFilesSelected={(files) => handleUploadZairyu(index, files)}
                />

                <ImageZone
                  existing={existingZairyu[code] ?? []}
                  uploads={order.zairyuCardFiles ?? []}
                  disabled={isFetchingDetails}
                  emptyText={t("supportSale.common.noFiles")}
                  onRemoveExisting={(key) =>
                    handleRemoveExistingZairyu(code, key)
                  }
                  onRemoveUpload={(fileIndex) =>
                    handleRemoveUploadedZairyu(index, fileIndex)
                  }
                  onPreview={(url) => setPreviewUrl(url)}
                />
              </Stack>
            </Paper>
          );
        })}
      </Stack>
    );
  };

  const renderBillSection = () => (
    <Stack spacing={1.5} key="bill-section">
      <Typography variant="subtitle2" fontWeight={600}>
        {t("supportSale.common.billTitle")}
      </Typography>
      <FileUploadField
        label={t("supportSale.actions.uploadBill")}
        helperText={t("supportSale.common.billHelper")}
        disabled={false}
        onFilesSelected={handleCommonBillUpload}
      />
      <ImageZone
        existing={existingBillImages}
        uploads={billFiles}
        emptyText={t("supportSale.common.noFiles")}
        onRemoveExisting={handleRemoveExistingBillImage}
        onRemoveUpload={handleRemoveCommonBill}
        onPreview={(url) => setPreviewUrl(url)}
      />
    </Stack>
  );

  const handleUploadZairyu = (index: number, files: File[]) => {
    const current = getValues(`orders.${index}.zairyuCardFiles`) ?? [];
    const next = [...current, ...files].slice(0, MAX_UPLOAD_FILES);
    setValue(`orders.${index}.zairyuCardFiles`, next, { shouldDirty: true });
  };

  const handleRemoveUploadedZairyu = (
    orderIndex: number,
    fileIndex: number
  ) => {
    const current = getValues(`orders.${orderIndex}.zairyuCardFiles`) ?? [];
    const next = current.filter((_, idx) => idx !== fileIndex);
    setValue(`orders.${orderIndex}.zairyuCardFiles`, next, {
      shouldDirty: true,
    });
  };

  const onSubmit = (values: NewSupportSaleFormValues) => {
    const ordersPayload = values.orders.reduce<
      Record<
        string,
        Omit<OrderEntryFormValues, "orderCode" | "zairyuCardFiles"> & {
          zairyuCardKeys: string[];
        }
      >
    >((acc, entry) => {
      if (!entry.orderCode) return acc;
      const { orderCode, zairyuCardFiles: _uploadFiles, ...rest } = entry;
      const remainingKeys =
        existingZairyu[orderCode]?.map((item) => item.key) ?? [];
      acc[orderCode] = {
        ...rest,
        zairyuCardKeys: remainingKeys,
      };
      return acc;
    }, {});

    const removeImagesPayload = {
      addressImage: removedImages.addressImage,
      billImages: removedImages.billImages,
      zairyuCards: removedImages.zairyuCards,
    };

    const { addressImageFile, billFiles, ...commonRest } = values.common;

    const normalizedCommon = {
      ...commonRest,
      my050:
        commonRest.my050 === "other" && commonRest.my050Other
          ? commonRest.my050Other
          : commonRest.my050,
      returnFormerProduct:
        commonRest.returnFormerProduct === "other" &&
        commonRest.returnFormerProductOther
          ? commonRest.returnFormerProductOther
          : commonRest.returnFormerProduct,
    };

    const normalizedOrders = Object.entries(ordersPayload).reduce<
      typeof ordersPayload
    >((acc, [orderCode, orderPayload]) => {
      const { promotionCodeOther, ...rest } = orderPayload;
      acc[orderCode] = {
        ...rest,
        promotionCode:
          rest.promotionCode === "other" && promotionCodeOther
            ? promotionCodeOther
            : rest.promotionCode,
        promotionCodeOther: undefined!,
      };
      return acc;
    }, {});

    const remainingBillImageKeys = existingBillImages.map((item) => item.key);

    const payload = {
      draftOrder: {
        ...normalizedCommon,
        billImageKeys: remainingBillImageKeys,
        orders: normalizedOrders,
      },
      removeImages: removeImagesPayload,
    };

    const zairyuFilesByOrder = values.orders.reduce<Record<string, File[]>>(
      (acc, entry) => {
        if (!entry.orderCode || !entry.zairyuCardFiles?.length) return acc;
        acc[entry.orderCode] = entry.zairyuCardFiles;
        return acc;
      },
      {}
    );

    const filesPayload = {
      addressImage: addressImageFile ? [addressImageFile] : [],
      billImages: billFiles ?? [],
      zairyuCards: zairyuFilesByOrder,
    };

    const formdataPayload = new FormData();
    const appendFormDataEntries = (prefix: string, value: unknown): void => {
      if (value === null || value === undefined) return;
      if (value instanceof File) {
        formdataPayload.append(prefix, value);
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          if (item === null || item === undefined) return;
          const key = `${prefix}[${index}]`;
          if (typeof item === "object" && !(item instanceof File)) {
            appendFormDataEntries(key, item);
          } else {
            formdataPayload.append(key, String(item));
          }
        });
        return;
      }
      if (typeof value === "object") {
        Object.entries(value as Record<string, unknown>).forEach(
          ([childKey, childValue]) => {
            appendFormDataEntries(`${prefix}[${childKey}]`, childValue);
          }
        );
        return;
      }
      formdataPayload.append(prefix, String(value));
    };

    appendFormDataEntries("draftOrder", payload.draftOrder);
    appendFormDataEntries("removeImages", payload.removeImages);

    filesPayload.addressImage.forEach((file) => {
      formdataPayload.append("files[addressImage]", file);
    });
    filesPayload.billImages.forEach((file) => {
      formdataPayload.append("files[billImages]", file);
    });
    Object.entries(filesPayload.zairyuCards).forEach(([code, files]) => {
      files.forEach((file) => {
        formdataPayload.append(`files[zairyuCards][${code}]`, file);
      });
    });

    const draftId = draft._id ?? draft.draftOrderCode ?? "";
    updateDraftOrder(String(draftId), formdataPayload)
      .then(() => {
        onDraftProcessed(String(draftId));
        const successMessage =
          orderCodes.length > 10
            ? `Chỉnh sửa ${orderCodes.length} đơn hàng thành công.`
            : `Chỉnh sửa đơn hàng ${orderCodes.join(", ")} thành công.`;
        onNotify({ message: successMessage, severity: "success" });
      })
      .catch((error: unknown) => {
        const message = isApiError(error)
          ? error.message
          : error instanceof Error && error.message
          ? error.message
          : "Không thể chỉnh sửa đơn hàng. Vui lòng thử lại.";
        onNotify({ message, severity: "error" });
      });
  };

  const orderCodes = (draft.orders ?? []).map((order, index) =>
    resolveOrderCode(order, index + 1)
  );
  const quantity = draft.quantity ?? watchedOrders.length ?? orderCodes.length;

  const requiredCommonFields = useMemo<
    { field: CommonFieldKey; label: string }[]
  >(
    () => [
      { field: "saleId", label: t("supportSale.fields.sale") },
      { field: "mbd", label: t("supportSale.fields.postalCode") },
      { field: "address", label: t("supportSale.fields.address") },
    ],
    [t]
  );

  const requiredOrderFields = useMemo<
    { field: OrderFieldKey; label: string }[]
  >(
    () => [
      { field: "productType", label: t("supportSale.fields.productType") },
      { field: "customerName", label: t("supportSale.fields.customerName") },
      {
        field: "productPackageId",
        label: t("supportSale.fields.productPackage"),
      },
      { field: "simDcmPlanId", label: t("supportSale.fields.simDcmPlan") },
      { field: "callOptionId", label: t("supportSale.fields.callOption") },
      { field: "activeDate", label: t("supportSale.fields.activeDate") },
      { field: "simExpiration", label: t("supportSale.fields.simExpiryDate") },
      {
        field: "deliveryMethod",
        label: t("supportSale.fields.deliveryMethod"),
      },
      { field: "promotionCode", label: t("supportSale.fields.promotionCode") },
    ],
    [t]
  );

  const validateBeforeSave = () => {
    const { common, orders } = getValues();
    const missingMessages: string[] = [];

    requiredCommonFields.forEach(({ field, label }) => {
      const value = common[field];
      if (value == null || String(value).trim() === "") {
        missingMessages.push(label);
      }
    });

    (orders ?? []).forEach((order, index) => {
      const code =
        order.orderCode ||
        orderCodes[index] ||
        `${t("supportSale.common.placeholder", { defaultValue: "Order" })} ${
          index + 1
        }`;
      requiredOrderFields.forEach(({ field, label }) => {
        const value = order[field];
        if (value == null || String(value).trim() === "") {
          missingMessages.push(`${label} (${code})`);
        }
      });
    });

    if (missingMessages.length) {
      onNotify({
        message: `Vui lòng điền đầy đủ: ${missingMessages.join(", ")}`,
        severity: "error",
      });
      return false;
    }

    return true;
  };

  const handleOpenSaveConfirm = () => {
    if (!validateBeforeSave()) return;
    setIsSaveConfirmOpen(true);
  };

  const handleCloseSaveConfirm = () => {
    setIsSaveConfirmOpen(false);
  };

  const handleConfirmSave = () => {
    setIsSaveConfirmOpen(false);
    handleSubmit(onSubmit)();
  };

  const sections: ReactNode[] = [];
  let pendingCommon: ReactNode[] = [];
  const flushCommon = () => {
    if (!pendingCommon.length) return;
    sections.push(
      <Grid container spacing={2} key={`common-group-${sections.length}`}>
        {pendingCommon}
      </Grid>
    );
    pendingCommon = [];
  };

  layoutSequence.forEach((item) => {
    if (item.type === "common") {
      const node = renderCommonField(item.field);
      if (node) pendingCommon.push(node);
      return;
    }

    flushCommon();

    if (item.type === "perOrder") {
      const node = renderPerOrderField(item.field);
      if (node) sections.push(node);
      return;
    }

    if (item.type === "zairyu") {
      const node = renderZairyuSection();
      if (node) sections.push(node);
      return;
    }

    if (item.type === "special" && item.field === "bill") {
      const node = renderBillSection();
      if (node) sections.push(node);
    }
  });
  flushCommon();

  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 2 }}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          spacing={1.5}
          alignItems={{ xs: "flex-start", md: "center" }}
        >
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Đơn hàng
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t("supportSale.summary.alert", { count: quantity })}
            </Typography>
          </Box>
          <Button
            variant="text"
            onClick={() => setIsCollapsed((prev) => !prev)}
          >
            {isCollapsed ? "Chi tiết" : "Thu gọn"}
          </Button>
        </Stack>

        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {t("supportSale.common.relatedOrders")}
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {orderCodes.map((code) => (
              <Chip key={code} label={code} size="small" color="primary" />
            ))}
          </Stack>
        </Box>

        <Collapse in={!isCollapsed} timeout="auto" unmountOnExit={false}>
          <Stack spacing={3}>
            {isFetchingDetails && (
              <Stack direction="row" spacing={1} alignItems="center">
                <CircularProgress size={20} />
                <Typography variant="body2">
                  {t("supportSale.detail.loading")}
                </Typography>
              </Stack>
            )}

            {!isFetchingDetails && !watchedOrders.length && (
              <Alert severity="info">
                {t("supportSale.common.selectOrder")}
              </Alert>
            )}

            {sections}

            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button
                variant="contained"
                onClick={handleOpenSaveConfirm}
                disabled={
                  !isDirty || !watchedOrders.length || isFetchingDetails
                }
              >
                {t("supportSale.actions.save")}
              </Button>
            </Stack>
          </Stack>
        </Collapse>
      </Stack>
      <ImagePreviewDialog
        open={Boolean(previewUrl)}
        url={previewUrl ?? ""}
        onClose={() => setPreviewUrl(null)}
      />
      <ConfirmDialog
        open={isSaveConfirmOpen}
        title="Xác nhận chỉnh sửa"
        description={`Xác nhận chỉnh sửa đơn hàng ${orderCodes.join(
          ", "
        )}. Bạn chỉ có thể chỉnh sửa một lần, sau đó những đơn hàng này sẽ được chuyển qua Japan team.`}
        confirmLabel="Xác nhận"
        cancelLabel="Quay lại"
        onClose={handleCloseSaveConfirm}
        onConfirm={handleConfirmSave}
      />
    </Paper>
  );
};
