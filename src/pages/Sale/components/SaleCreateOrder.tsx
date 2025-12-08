import { useForm, Controller } from "react-hook-form";
import {
  MenuItem,
  Select,
  TextField,
  FormControl,
  FormHelperText,
  Autocomplete,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button as MuiButton,
  List,
  ListItem,
} from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FilePreviewInput } from "./uploadFile";
import { Plus } from "lucide-react";
import {
  CALL_OPTION_PLANS,
  DATA_SIM_V2,
  DEALING_CHANNEL_OPTIONS,
  DURATION_PACKAGE_OPTIONS,
  INITIAL_OPTIONS,
  DATA_PRODUCT,
} from "@/store/feDatabase";
import { CreateOrderDTO } from "../../../types/order";
import { createDraftOrder } from "../../../api/orders";
import { Notification } from "../../../components/feedback/Notification";
import { isApiError } from "../../../api/core/errors";
import { useSalesQuery } from "@/api/account/queries";
import { SaleAccount } from "@/api/account";

const SaleCreateOrder: React.FC = () => {
  const { t } = useTranslation();
  const [addressImage, setAddressImage] = useState<File[]>([]);
  const [zairyuCards, setZairyuCards] = useState<File[]>([]);
  const [billImages, setBillImages] = useState<File[]>([]);
  const [notification, setNotification] = useState({
    open: false,
    severity: "info" as "success" | "error" | "info",
    message: "",
  });
  const [validationDialog, setValidationDialog] = useState<{
    open: boolean;
    errors: string[];
  }>({ open: false, errors: [] });

  const [customerTypeState, setCustomerType] = useState<
    "new" | "existing" | ""
  >("");

  const {
    data: sales = [],
    isLoading: isSalesLoading,
    isError: isSalesError,
  } = useSalesQuery<SaleAccount[]>();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm<CreateOrderDTO>({
    mode: "onChange",
    defaultValues: {
      saleId: "",
      affiliateNumber: "",
      productPackageId: "",
      simDcmPlanId: "",
      callOptionId: "",
      monthlyFee: 0,
      zairyuCards: [], // giữ field để backend dễ map (optional)
      dealingChannel: "",
      quantity: 0,
      cost: 0,
      startCollectFee: "",
      codPayment: 0,
      customerName: "",
      address: "",
      addressImage: "", // giữ placeholder cho BE (optional)
      customerPhoneNumber: "",
      customerKind: "",
      receiveDate: "",
      deliveryTime: "",
      customerContactInformation: "",
      billImages: [], // giữ placeholder cho BE (optional)
      orderSupporters: "",
      durationPackage: -1,
      durationPackageOther: 0,
      notice: "",
      customerType: "",
      initial: "",
      oldCustomerPhoneNumber: "",
      pukCode: "",
      checkGB: "",
    },
  });
  const selectedDurationPackage = watch("durationPackage");

  const formValidation = (
    baseFields: Record<string, string | number | undefined>
  ) => {
    const errorList: string[] = [];
    if (
      baseFields.customerKind === "existing" &&
      !baseFields.customerPhoneNumber
    ) {
      errorList.push(
        t(
          "sale.createOrder.errors.existingPhone",
          "Vui lòng nhập số điện thoại khách hàng khi chọn khách hàng cũ"
        )
      );
    }
    if (
      baseFields.customerKind === "existing" &&
      !baseFields.oldCustomerPhoneNumber
    ) {
      errorList.push(
        t(
          "sale.createOrder.errors.existingOldPhone",
          "Vui lòng nhập số điện thoại cũ khi chọn khách hàng cũ"
        )
      );
    }

    return errorList;
  };

  const onSubmit = handleSubmit(async (data) => {
    const formData = new FormData();
    const normalizedDurationPackage =
      data.durationPackage === -1
        ? (data.durationPackageOther ?? 0)
        : data.durationPackage;

    const baseFields: Record<string, string | number | undefined> = {
      saleId: data.saleId,
      affiliateNumber: data.affiliateNumber,
      productPackageId: data.productPackageId,
      simDcmPlanId: data.simDcmPlanId,
      callOptionId: data.callOptionId,
      monthlyFee: data.monthlyFee,
      dealingChannel: data.dealingChannel,
      quantity: data.quantity,
      codPayment: data.codPayment,
      cost: data.cost,
      startCollectFee: data.startCollectFee,
      customerName: data.customerName,
      address: data.address,
      customerPhoneNumber: data.customerPhoneNumber,
      customerKind: data.customerKind,
      oldCustomerPhoneNumber: data.oldCustomerPhoneNumber,
      receiveDate: data.receiveDate,
      deliveryTime: data.deliveryTime,
      customerContactInformation: data.customerContactInformation,
      durationPackage: data.durationPackage,
      durationPackageOther: normalizedDurationPackage || '',
      notice: data.notice,
      customerType: data.customerType || customerTypeState,
      initial: data.initial,
      pukCode: data.pukCode,
      checkGB: data.checkGB,
    };

    const errorList = formValidation(baseFields);
    if (errorList.length) {
      setValidationDialog({ open: true, errors: errorList });
      return;
    }

    Object.entries(baseFields).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      formData.append(key, typeof value === "number" ? String(value) : value);
    });

    const supporterValues = (data.orderSupporters || "")
      .split(/[\n,]/)
      .map((value) => value.trim())
      .filter(Boolean);

    supporterValues.forEach((supporter) => {
      formData.append("orderSupporters", supporter);
    });

    zairyuCards.forEach((file) => formData.append("zairyuCards", file));
    billImages.forEach((file) => formData.append("billImages", file));

    if (addressImage[0]) {
      formData.append("addressImage", addressImage[0]);
    }
    try {
      await createDraftOrder(formData);
      setNotification({
        open: true,
        severity: "success",
        message: "Tạo đơn hàng thành công",
      });
    } catch (error) {
      const message = isApiError(error)
        ? error.message
        : "Failed to create draft order";
      setNotification({
        open: true,
        severity: "error",
        message,
      });
    }
  });

  return (
    <div className="max-w-2xl mx-auto sale-child-content">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Lên đơn (Place Order) - SIM, Pocket WiFi
      </h2>
      <p className="text-sm text-gray-600 mb-6 italic">
        Vui lòng điền đầy đủ thông tin và chính xác (Please fill in the
        information completely and accurately). Onegaishimasu!
      </p>

      <form onSubmit={onSubmit} className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-4">
          {/* Người lên đơn (Sale's Name) */}
          <label className="block text-sm font-bold text-gray-700 mb-2">
            Người lên đơn <span className="text-red-600">*</span>
          </label>
          <Controller
            name="saleId"
            control={control}
            rules={{ required: "Bắt buộc chọn người sale" }}
            render={({ field, fieldState }) => {
              const selectedOption =
                sales.find((sale) => sale._id === field.value) ?? null;
              return (
                <Autocomplete
                  options={sales}
                  loading={isSalesLoading}
                  disabled={isSalesLoading}
                  getOptionLabel={(option) =>
                    option.name || option.username || option._id || ""
                  }
                  isOptionEqualToValue={(option, value) =>
                    option?._id === value?._id
                  }
                  value={selectedOption}
                  onChange={(_, value) =>
                    field.onChange(value ? value._id : "")
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Người lên đơn (Sale's Name)"
                      placeholder="Chọn"
                      error={!!fieldState.error}
                      helperText={
                        fieldState.error?.message ||
                        (isSalesError ? "Không thể tải danh sách sale" : "")
                      }
                      size="small"
                    />
                  )}
                />
              );
            }}
          />

          {/* Affiliate Number */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              AFFILIATE NUMBER <span className="text-red-600">*</span>
            </label>
            <TextField
              fullWidth
              size="small"
              placeholder="Câu trả lời của bạn"
              {...register("affiliateNumber", { required: "Bắt buộc" })}
              error={!!errors.affiliateNumber}
              helperText={errors.affiliateNumber?.message}
            />
          </div>

          {/* Gói đăng ký */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Gói đăng ký (Product Package){" "}
              <span className="text-red-600">*</span>
            </label>
            <Controller
              name="productPackageId"
              control={control}
              rules={{ required: "Bắt buộc" }}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={!!fieldState.error} size="small">
                  <Select
                    displayEmpty
                    value={field.value || ""}
                    onChange={field.onChange}
                    MenuProps={{ style: { maxHeight: 500 } }}
                  >
                    <MenuItem value="">
                      <em>Chọn</em>
                    </MenuItem>
                    {DATA_PRODUCT.map((pkg) => (
                      <MenuItem key={pkg._id} value={pkg._id}>
                        {pkg.name}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
          </div>

          {/* Gói thời hạn */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Gói thời hạn (Duration Package){" "}
              <span className="text-red-600">*</span>
            </label>
            <Controller
              name="durationPackage"
              control={control}
              rules={{ required: "Bắt buộc" }}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={!!fieldState.error} size="small">
                  <Select
                    displayEmpty
                    value={field.value || ""}
                    onChange={(event) => field.onChange(event.target.value)}
                  >
                    <MenuItem value="">
                      <em>Chọn</em>
                    </MenuItem>
                    {DURATION_PACKAGE_OPTIONS.map((duration) => (
                      <MenuItem key={duration.value} value={duration.value}>
                        {duration.label}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
            {selectedDurationPackage === -1 && (
              <div className="mt-2">
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Nhập gói thời hạn"
                  {...register("durationPackageOther", {
                    validate: (value) => {
                      if (selectedDurationPackage !== -1) return true;
                      return String(value)?.trim()
                        ? true
                        : "Vui lòng nhập gói thời hạn";
                    },
                  })}
                  error={!!errors.durationPackageOther}
                  helperText={errors.durationPackageOther?.message}
                />
              </div>
            )}
          </div>

          {/* SIM DCM (Data plan) */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              SIM DCM (Gói data)
              <span className="text-red-600"> *</span>
            </label>
            <Controller
              name="simDcmPlanId"
              control={control}
              rules={{ required: "Bắt buộc" }}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={!!fieldState.error} size="small">
                  <Select
                    displayEmpty
                    value={field.value || ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    MenuProps={{ style: { maxHeight: 500 } }}
                  >
                    <MenuItem value="">
                      <em>Chọn</em>
                    </MenuItem>
                    {DATA_SIM_V2.map((opt) => (
                      <MenuItem key={opt._id} value={opt._id}>
                        {opt.saleDisplay}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
          </div>

          {/* Tuỳ chọn gọi (Kake Houdai) */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Tuỳ chọn gọi (Kake Houdai)
              <span className="text-red-600"> *</span>
            </label>
            <Controller
              name="callOptionId"
              control={control}
              rules={{ required: "Bắt buộc" }}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={!!fieldState.error} size="small">
                  <Select
                    displayEmpty
                    value={field.value || ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    MenuProps={{ style: { maxHeight: 500 } }}
                  >
                    <MenuItem value="">
                      <em>Chọn</em>
                    </MenuItem>
                    {CALL_OPTION_PLANS.map((opt) => (
                      <MenuItem key={opt._id} value={opt._id}>
                        {opt.saleViDisplay}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
          </div>

          {/* Lưu ý */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-900 mb-2">LUU Ý</p>
            <p className="text-sm text-blue-800">
              Đối với Docomo nếu khách hàng có đăng ký thêm các gói nghe gọi thì
              vui lòng ghi vào ghi chú
            </p>
            <p className="text-sm text-blue-800 italic mt-1">
              (For Docomo, if customers have registered for additional calling
              packages, please write them down in the notes)
            </p>
          </div>

          {/* Cước tháng */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Cước tháng/Montly fee <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("monthlyFee", {
                required: "Bắt buộc",
                valueAsNumber: true,
                min: { value: 0, message: "Không âm" },
              })}
            />
            {errors.monthlyFee && (
              <p className="text-sm text-red-600 mt-1">
                {errors.monthlyFee.message as any}
              </p>
            )}
          </div>

          {/* Giá vốn
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Giá vốn <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("cost", {
                required: "Bắt buộc",
                valueAsNumber: true,
                min: { value: 0, message: "Không âm" },
              })}
            />
            {errors.cost && (
              <p className="text-sm text-red-600 mt-1">
                {errors.cost.message as any}
              </p>
            )}
          </div> */}

          {/* Ngày bắt đầu thu tiền */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Ngày bắt đầu thu tiền (Start collect fee){" "}
              <span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("startCollectFee", {
                required: "Vui lòng chọn ngày",
              })}
            />
            {errors.startCollectFee && (
              <p className="text-sm text-red-600 mt-1">
                {errors.startCollectFee.message as any}
              </p>
            )}
          </div>

          {/* Zairyu Card (files ngoài RHF) */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Zairyu Card (Hình thẻ gai Docomo hoặc Home WiFi)
            </label>
            <p className="text-xs text-gray-600 mb-2">
              *Bắt buộc up hình thẻ gai nếu lên đơn sim Docomo hoặc WiFi Cố định
            </p>
            <p className="text-xs text-gray-500 mb-2">
              Tối đa 10 tệp, 10MB/tệp
            </p>
            <FilePreviewInput
              multiple
              value={zairyuCards}
              onChange={setZairyuCards}
              maxFiles={10}
            />
          </div>

          {/* Page/WhatsApp */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Page/WhatsApp chốt (Sale's Page or WhatsApp){" "}
              <span className="text-red-600">*</span>
            </label>
            <Controller
              name="dealingChannel"
              control={control}
              rules={{ required: "Bắt buộc" }}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={!!fieldState.error} size="small">
                  <Select
                    displayEmpty
                    value={field.value || ""}
                    onChange={(event) => field.onChange(event.target.value)}
                  >
                    <MenuItem value="">
                      <em>Chọn</em>
                    </MenuItem>
                    {DEALING_CHANNEL_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {t(option.labelKey)}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>
                    {fieldState.error?.message}
                  </FormHelperText>
                </FormControl>
              )}
            />
          </div>

          {/* Số lượng */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Số lượng orders (Quantity) <span className="text-red-600">*</span>
            </label>
            <input
              type="number"
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("quantity", {
                required: "Bắt buộc",
                valueAsNumber: true,
                min: { value: 1, message: "Tối thiểu 1" },
              })}
            />
            {errors.quantity && (
              <p className="text-sm text-red-600 mt-1">
                {errors.quantity.message as any}
              </p>
            )}
          </div>

          {/* COD Payment */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Số tiền thanh toán COD (COD Payment){" "}
              <span className="text-red-600">*</span>
            </label>
            <p className="text-xs text-gray-600 mb-2 italic">
              Nếu thanh toán khi nhận hàng thì điền, không thì điền 0
            </p>
            <input
              type="number"
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("codPayment", {
                required: "Bắt buộc",
                valueAsNumber: true,
                min: { value: 0, message: "Không âm" },
              })}
            />
            {errors.codPayment && (
              <p className="text-sm text-red-600 mt-1">
                {errors.codPayment.message as any}
              </p>
            )}
          </div>

          {/* Tên người nhận */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Tên người nhận (Customer's Name){" "}
              <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("customerName", { required: "Bắt buộc" })}
            />
            {errors.customerName && (
              <p className="text-sm text-red-600 mt-1">
                {errors.customerName.message}
              </p>
            )}
          </div>

          {/* Địa chỉ */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Địa chỉ (Address)
            </label>
            <input
              type="text"
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("address")}
            />
          </div>

          {/* Địa chỉ bằng hình (files ngoài RHF) */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Địa chỉ bằng hình (Address Image)
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Tải 1 tệp, tối đa 100MB
            </p>
            <FilePreviewInput
              multiple={false}
              value={addressImage}
              onChange={setAddressImage}
              maxFiles={1}
            />
          </div>

          {/* Số điện thoại */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Số điện thoại (Phone number) - Optional
            </label>
            <input
              type="tel"
              placeholder="Nhập số điện thoại"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          {...register("customerPhoneNumber")}
        />
      </div>

      {customerTypeState === "existing" && (
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">
            Số điện thoại cũ (Old customer phone)
          </label>
          <TextField
            fullWidth
            size="small"
            placeholder="Nhập số điện thoại cũ"
            {...register("oldCustomerPhoneNumber", {
              validate: (value) => {
                if (customerTypeState !== "existing") return true;
                return value?.trim()
                  ? true
                  : "Vui lòng nhập số điện thoại cũ của khách hàng";
              },
            })}
            error={!!errors.oldCustomerPhoneNumber}
            helperText={errors.oldCustomerPhoneNumber?.message}
          />
        </div>
      )}

      {/* Loại khách hàng (new/existing) */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-3">
          👥 Loại khách hàng (Customer Type){" "}
          <span className="text-red-600">*</span>
            </label>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="new"
                  checked={customerTypeState === "new"}
                  className="w-4 h-4 text-green-600 focus:ring-green-500"
                  {...register("customerKind", {
                    required: "Bắt buộc",
                  })}
                  onChange={() => setCustomerType("new")}
                />
                <span className="text-sm font-bold text-gray-700">
                  🆕 Khách hàng mới
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="existing"
                  checked={customerTypeState === "existing"}
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  {...register("customerKind", {
                    required: "Bắt buộc",
                  })}
                  onChange={() => setCustomerType("existing")}
                />
                <span className="text-sm font-bold text-gray-700">
                  ✅ Khách hàng cũ
                </span>
              </label>
            </div>
            {errors.customerKind && (
              <p className="text-sm text-red-600 mt-1">
                {errors.customerKind.message}
              </p>
            )}
          </div>

          {/* Ngày nhận hàng */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Ngày nhận hàng (Receive date)
            </label>
            <input
              type="date"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("receiveDate")}
            />
          </div>

          {/* Thời gian nhận hàng */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Thời gian nhận hàng (Delivery time){" "}
              <span className="text-red-600">*</span>
            </label>
            <select
              defaultValue=""
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("deliveryTime", { required: "Bắt buộc" })}
            >
              <option value="">Chọn</option>
              <option value="08:00-12:00">08:00-12:00</option>
              <option value="12:00-14:00">12:00-14:00</option>
              <option value="14:00-16:00">14:00-16:00</option>
              <option value="16:00-18:00">16:00-18:00</option>
              <option value="18:00-20:00">18:00-20:00</option>
              <option value="20:00-21:00">20:00-21:00</option>
            </select>
            {errors.deliveryTime && (
              <p className="text-sm text-red-600 mt-1">
                {errors.deliveryTime.message}
              </p>
            )}
          </div>

          {/* Thông tin liên hệ KH */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Thông tin liên hệ khách hàng (FB link, WhatsApp){" "}
              <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("customerContactInformation", {
                required: "Bắt buộc",
              })}
            />
            {errors.customerContactInformation && (
              <p className="text-sm text-red-600 mt-1">
                {errors.customerContactInformation.message}
              </p>
            )}
          </div>

          {/* BILL (files ngoài RHF) */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              BILL
            </label>
            <p className="text-xs text-gray-600 mb-2">
              Bill or smartpit khách thanh toán trước
            </p>
            <p className="text-xs text-gray-500 mb-2">
              Tối đa 5 tệp, 100MB/tệp
            </p>
            <FilePreviewInput
              multiple
              value={billImages}
              onChange={setBillImages}
              maxFiles={5}
            />
          </div>

          {/* Đơn hỗ trợ */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Đơn hỗ trợ (Support orders) - Optional
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Nhập nhiều supporter, ngăn cách bằng dấu phẩy hoặc xuống dòng
            </p>
            <textarea
              rows={2}
              placeholder="Ví dụ: Supporter A, Supporter B"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("orderSupporters")}
            />
          </div>

          {/* Ghi chú */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Ghi chú (Notice) - Optional
            </label>
            <textarea
              rows={3}
              placeholder="Câu trả lời của bạn"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              {...register("notice", { required: false })}
            />
          </div>

          {/* LOẠI KHÁCH (CUSTOMER TYPE) – group khác */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              LOẠI KHÁCH (CUSTOMER TYPE) <span className="text-red-600">*</span>
            </label>
            <div className="space-y-2">
              {[
                "DATA GIỚI THIỆU(SECOND TIME BUYERS OR REFERRALS)",
                "KHÁCH MỚI (NEW CUSTOMER)",
                "CỘNG TÁC VIÊN (AFFILIATE)",
              ].map((val) => (
                <label key={val} className="flex items-center">
                  <input
                    type="radio"
                    value={val}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    {...register("customerType", {
                      required: "Bắt buộc",
                    })}
                  />
                  <span className="ml-2 text-sm text-gray-700">{val}</span>
                </label>
              ))}
            </div>
            {errors.customerType && (
              <p className="text-sm text-red-600 mt-1">
                {errors.customerType.message}
              </p>
            )}
          </div>

          {/* INITIAL */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              INITIAL <span className="text-red-600">*</span>
            </label>
            <div className="space-y-2">
              {INITIAL_OPTIONS.map((val) => (
                <label key={val} className="flex items-center">
                  <input
                    type="radio"
                    value={val}
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    {...register("initial", { required: "Bắt buộc" })}
                  />
                  <span className="ml-2 text-sm text-gray-700">{val}</span>
                </label>
              ))}
            </div>
            {errors.initial && (
              <p className="text-sm text-red-600 mt-1">
            {errors.initial.message}
          </p>
        )}
      </div>

      {/* PUK Code */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-2">
          PUK Code
        </label>
        <TextField
          fullWidth
          size="small"
          placeholder="Nhập PUK Code"
          {...register("pukCode")}
        />
      </div>

      {/* Check GB */}
      <div>
        <label className="block text-sm font-bold text-gray-700 mb-2">
          Check GB
        </label>
        <TextField
          fullWidth
          size="small"
          placeholder="Nhập thông tin Check GB"
          {...register("checkGB")}
        />
      </div>

      <Tooltip
        title={
          !isValid
            ? t(
                "sale.createOrder.validation.fillRequired",
                    "Vui lòng nhập hết các trường yêu cầu"
                  )
                : ""
            }
            disableHoverListener={isValid}
          >
            <span className="w-full">
              <button
                type="submit"
                disabled={!isValid}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Plus size={20} />
                Tạo Đơn Hàng
              </button>
            </span>
          </Tooltip>
        </div>
      </form>
      <Notification
        open={notification.open}
        severity={notification.severity}
        message={notification.message}
        onClose={() =>
          setNotification((prev) => ({
            ...prev,
            open: false,
          }))
        }
      />
      <Dialog
        open={validationDialog.open}
        onClose={() => setValidationDialog({ open: false, errors: [] })}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {t(
            "sale.createOrder.validation.title",
            "Vui lòng kiểm tra thông tin"
          )}
        </DialogTitle>
        <DialogContent dividers>
          <List sx={{ listStyleType: "disc", pl: 3 }}>
            {validationDialog.errors.map((error, index) => (
              <ListItem
                key={`${error}-${index}`}
                sx={{
                  display: "list-item",
                  py: 0.5,
                }}
              >
                {error}
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <MuiButton
            variant="contained"
            onClick={() => setValidationDialog({ open: false, errors: [] })}
          >
            {t("common.close", "Đóng")}
          </MuiButton>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default SaleCreateOrder;
