export const DATA_DCM_SIM = [
  {
    _id: "none",
    saleDisplay: "None",
    supportDisplay: "なし",
  },
  {
    _id: "200mbps",
    saleDisplay: "200mbps",
    supportDisplay: "200mbps",
  },
  {
    _id: "1gbmonth",
    saleDisplay: "1GB/month",
    supportDisplay: "1GB/月",
  },
  {
    _id: "3gbmonth",
    saleDisplay: "3GB/month",
    supportDisplay: "3GB/月",
  },
  {
    _id: "5gbmonth",
    saleDisplay: "5GB/month",
    supportDisplay: "5GB/月",
  },
  {
    _id: "7gbmonth",
    saleDisplay: "7GB/month",
    supportDisplay: "7GB/月",
  },
  {
    _id: "10gbmonth",
    saleDisplay: "10GB/month",
    supportDisplay: "10GB/月",
  },
  {
    _id: "20gbmonth",
    saleDisplay: "20GB/month",
    supportDisplay: "20GB/月",
  },
  {
    _id: "25gbmonth",
    saleDisplay: "25GB/month",
    supportDisplay: "25GB/月",
  },
  {
    _id: "30gbmonth",
    saleDisplay: "30GB/month",
    supportDisplay: "30GB/月",
  },
  {
    _id: "50gbmonth",
    saleDisplay: "50GB/month",
    supportDisplay: "50GB/月",
  },
] as const;

export const CALL_OPTION_PLANS = [
  {
    _id: "none",
    saleViDisplay: "Không",
    saleEnDisplay: "None",
    supportDisplay: "なし(không)",
  },
  {
    _id: "5minunlimited",
    saleViDisplay: "Gọi không giới hạn 5 phút (495¥)",
    saleEnDisplay: "5-minute unlimited call (495¥)",
    supportDisplay: "5分かけ放題 (495¥)",
  },
  {
    _id: "10minunlimited",
    saleViDisplay: "Gọi không giới hạn 10 phút (605¥)",
    saleEnDisplay: "10-minute unlimited call (605¥)",
    supportDisplay: "10分かけ放題 (605¥)",
  },
  {
    _id: "15minunlimited",
    saleViDisplay: "Gọi không giới hạn 15 phút (1100¥)",
    saleEnDisplay: "15-minute unlimited call (1100¥)",
    supportDisplay: "15分かけ放題 (1100¥)",
  },
  {
    _id: "fullunlimited",
    saleViDisplay: "Gọi không giới hạn hoàn toàn (2090¥)",
    saleEnDisplay: "Full unlimited call (2090¥)",
    supportDisplay: "完全かけ放題 (2090円¥)",
  },
  {
    _id: "75minunlimited",
    saleViDisplay: "Gọi không giới hạn 75 phút (550¥)",
    saleEnDisplay: "75-minute unlimited call (550¥)",
    supportDisplay: "75分かけ放題 (550¥)",
  },
  {
    _id: "250minunlimited",
    saleViDisplay: "Gọi không giới hạn 250 phút (1100¥)",
    saleEnDisplay: "250-minute unlimited call (1100¥)",
    supportDisplay: "250分かけ放題 (1100¥)",
  },
  {
    _id: "500minunlimited",
    saleViDisplay: "Gọi không giới hạn 500 phút (1900¥)",
    saleEnDisplay: "500-minute unlimited call (1900¥)",
    supportDisplay: "500分かけ放題 (1900¥)",
  },
] as const;

export const REGISTRATION_PACKAGES = [
  { _id: "package_1", name: "SoftBank 100GB Full - Theo tháng (Monthly)" },
  {
    _id: "package_2",
    name: "SoftBank 100GB Full - Theo tháng (Monthly) receive call",
  },
  {
    _id: "package_3",
    name: "SoftBank 100GB Full (3.3GB) - Theo tháng (Monthly)",
  },
  { _id: "package_4", name: "SoftBank 50GB - Theo tháng (Monthly)" },
  { _id: "package_5", name: "SoftBank 40GB - Theo tháng (Monthly)" },
  { _id: "package_6", name: "SoftBank 35GB - Theo tháng (Monthly)" },
  { _id: "package_7", name: "SoftBank 30GB - Theo tháng (Monthly)" },
  { _id: "package_8", name: "SoftBank Unlimited - Theo tháng (Monthly)" },
  { _id: "package_9", name: "SoftBank 100GB - 6 Tháng (6 Months)" },
  { _id: "package_10", name: "SoftBank 50GB - 6 Tháng (6 Months)" },
  { _id: "package_11", name: "SoftBank 40GB - 6 Tháng (6 Months)" },
  { _id: "package_12", name: "SoftBank 30GB - 6 Tháng (6 Months)" },
  { _id: "package_13", name: "SoftBank Unlimited - 6 tháng (6 months)" },
  { _id: "package_14", name: "SoftBank 100GB Full - Bán đứt năm (1 Year)" },
  {
    _id: "package_15",
    name: "SoftBank 100GB Full (3.3GB) - Đứt năm (1 year)",
  },
  { _id: "package_16", name: "SoftBank 50GB - Bán đứt năm (1 Year)" },
  { _id: "package_17", name: "SoftBank 40GB - Bán đứt năm (1 Year)" },
  { _id: "package_18", name: "SoftBank 35GB - Bán đứt năm (1 Year)" },
  { _id: "package_19", name: "SoftBank 30GB - Bán đứt năm (1 Year)" },
  { _id: "package_20", name: "SoftBank 10GB - Bán đứt năm (1 Year)" },
  { _id: "package_21", name: "SoftBank 5GB - Bán đứt năm (1 Year)" },
  { _id: "package_22", name: "SoftBank 1GB - Bán đứt năm (1 Year)" },
  { _id: "package_23", name: "Rakuten 3GB - Bán đứt năm (1 Year)" },
  { _id: "package_24", name: "Rakuten 7GB - Bán đứt năm (1 Year)" },
  { _id: "package_25", name: "Rakuten 100GB - Theo tháng (Monthly)" },
  { _id: "package_26", name: "Rakuten Unlimited" },
  { _id: "package_27", name: "Rakuten Unlimited no calls" },
  { _id: "package_28", name: "Rakuten 200GB - Theo tháng (Monthly)" },
  { _id: "package_29", name: "Rakuten 300GB - Theo tháng (Monthly)" },
  { _id: "package_30", name: "Docomo - Bán đứt năm (1 Year)" },
  { _id: "package_31", name: "Docomo - 6 tháng (6 months)" },
  { _id: "package_32", name: "Docomo 200mbps" },
  { _id: "package_33", name: "Docomo 1GB" },
  { _id: "package_34", name: "Docomo 5GB" },
  { _id: "package_35", name: "Docomo 10GB" },
  { _id: "package_36", name: "Docomo 20GB" },
  { _id: "package_37", name: "Docomo 25GB" },
  { _id: "package_38", name: "Docomo 30GB" },
  { _id: "package_39", name: "Docomo 50GB" },
  {
    _id: "package_40",
    name: "POCKET WIFI UNLIMITED DATA - KHÔNG GIỚI HẠN DUNG LƯỢNG (X12)",
  },
  { _id: "package_41", name: "Pocket Zeus Unlimited" },
  { _id: "package_42", name: "POCKET WIFI 100GB" },
  { _id: "package_43", name: "WIFI L13" },
  { _id: "package_44", name: "Zeus WiFi" },
  { _id: "package_45", name: "eSim 3GB/30 ngày" },
  { _id: "package_46", name: "eSim Full Data 24 giờ" },
  { _id: "package_47", name: "Pocket SIM FULL" },
  { _id: "package_48", name: "5G DOCK WIFI FULL" },
  { _id: "package_49", name: "WIFI GLOCALME U3" },
  { _id: "package_50", name: "ESIM RAKUTEN" },
] as const;

export const DURATION_PACKAGE_OPTIONS = [
  { value: "Theo tháng", label: "Theo tháng" },
  { value: "1 tháng", label: "1 tháng" },
  { value: "2 tháng", label: "2 tháng" },
  { value: "3 tháng", label: "3 tháng" },
  { value: "4 tháng", label: "4 tháng" },
  { value: "5 tháng", label: "5 tháng" },
  { value: "6 tháng", label: "6 tháng" },
  { value: "7 tháng", label: "7 tháng" },
  { value: "8 tháng", label: "8 tháng" },
  { value: "9 tháng", label: "9 tháng" },
  { value: "10 tháng", label: "10 tháng" },
  { value: "11 tháng", label: "11 tháng" },
  { value: "12 tháng", label: "12 tháng" },
  { value: "13 tháng", label: "13 tháng" },
  { value: "custom", label: "..." },
] as const;

export const INITIAL_OPTIONS = ["HAVE INITIAL", "NO INITIAL"] as const;

export const CTS_VN_OPTIONS = [
  { _id: "t1", name: "T1" },
  { _id: "t2", name: "T2" },
  { _id: "t3", name: "T3" },
] as const;

export const REGISTRATION_TYPE_OPTIONS = [
  {
    value: "new",
    labelKey: "supportSale.options.registrationType.new",
  },
  {
    value: "renew",
    labelKey: "supportSale.options.registrationType.renew",
  },
  {
    value: "replace-expired-sim",
    labelKey: "supportSale.options.registrationType.replaceExpiredSim",
  },
  {
    value: "change-plan",
    labelKey: "supportSale.options.registrationType.changePlan",
  },
  {
    value: "replace-faulty-sim",
    labelKey: "supportSale.options.registrationType.replaceFaultySim",
  },
  {
    value: "mnp-3300",
    labelKey: "supportSale.options.registrationType.mnp3300",
  },
  {
    value: "restore-number",
    labelKey: "supportSale.options.registrationType.restoreNumber",
  },
  {
    value: "other",
    labelKey: "supportSale.options.registrationType.other",
  },
] as const;

export const PRODUCT_TYPE_OPTIONS = [
  {
    value: "monthly",
    labelKey: "supportSale.options.productType.monthly",
  },
  {
    value: "outright",
    labelKey: "supportSale.options.productType.outright",
  },
  {
    value: "esim",
    labelKey: "supportSale.options.productType.esim",
  },
] as const;

export type DeliveryMethodOption = {
  value: string;
  labels: {
    vi: string;
    en: string;
    jp: string;
  };
};

export const DELIVERY_METHOD_OPTIONS: DeliveryMethodOption[] = [
  {
    value: "hand-delivery",
    labels: {
      vi: "Trao tay",
      en: "Hand delivery",
      jp: "手渡し",
    },
  },
  {
    value: "cod-yubin-800",
    labels: {
      vi: "Ship COD Yubin - 800¥",
      en: "Yubin COD shipping - 800¥",
      jp: "代引き（ship cod yubin）800¥",
    },
  },
  {
    value: "cod-yubin-express-1500",
    labels: {
      vi: "Ship COD Yubin nhanh - 1500¥",
      en: "Yubin COD express - 1500¥",
      jp: "代引き（ship cod yubin-ship nhanh）1500¥",
    },
  },
  {
    value: "ship-430",
    labels: {
      vi: "Phí ship 430¥",
      en: "Shipping fee 430¥",
      jp: "送料430円",
    },
  },
  {
    value: "ship-600",
    labels: {
      vi: "Phí ship 600¥",
      en: "Shipping fee 600¥",
      jp: "送料600円",
    },
  },
  {
    value: "company-pay",
    labels: {
      vi: "Công ty trả ship",
      en: "Prepaid shipping (company pays)",
      jp: "元払い（会社負担）",
    },
  },
  {
    value: "customer-pay",
    labels: {
      vi: "Khách trả tiền ship",
      en: "Collect on delivery (customer pays)",
      jp: "着払い（お客様負担）",
    },
  },
  {
    value: "ship-200",
    labels: {
      vi: "Phí ship 200¥",
      en: "Shipping fee 200¥",
      jp: "送料200円",
    },
  },
] as const;

export const DELIVERY_TIME_OPTIONS = [
  "08:00-12:00",
  "12:00-14:00",
  "14:00-16:00",
  "16:00-18:00",
  "18:00-20:00",
  "20:00-21:00",
] as const;

export const MY050_OPTIONS = [
  {
    value: "topup-1100",
    labelKey: "supportSale.options.my050.topup",
  },
  {
    value: "other",
    labelKey: "supportSale.options.my050.other",
  },
] as const;

export const RETURN_PRODUCT_OPTIONS = [
  {
    value: "sim",
    labelKey: "supportSale.options.returnProduct.sim",
  },
  {
    value: "wifi",
    labelKey: "supportSale.options.returnProduct.wifi",
  },
  {
    value: "other",
    labelKey: "supportSale.options.returnProduct.other",
  },
] as const;

export const PROMOTION_CODE_OPTIONS = [
  {
    value: "CTS-6Y-F789",
    labelKey: "supportSale.options.promotionCode.ctsF789",
  },
  {
    value: "CTS-6Y-F8910",
    labelKey: "supportSale.options.promotionCode.ctsF8910",
  },
  {
    value: "CTS-6Y-F1011",
    labelKey: "supportSale.options.promotionCode.ctsF1011",
  },
  {
    value: "none",
    labelKey: "supportSale.options.promotionCode.none",
  },
  {
    value: "other",
    labelKey: "supportSale.options.promotionCode.other",
  },
] as const;

export const DEALING_CHANNEL_OPTIONS = [
  {
    value: "facebook",
    labelKey: "supportSale.options.dealingChannel.facebook",
  },
  {
    value: "linkedin",
    labelKey: "supportSale.options.dealingChannel.linkedin",
  },
  {
    value: "instagram",
    labelKey: "supportSale.options.dealingChannel.instagram",
  },
  {
    value: "whatsapp",
    labelKey: "supportSale.options.dealingChannel.whatsapp",
  },
  {
    value: "phone",
    labelKey: "supportSale.options.dealingChannel.phone",
  },
  {
    value: "tiktok",
    labelKey: "supportSale.options.dealingChannel.tiktok",
  },
  {
    value: "direct",
    labelKey: "supportSale.options.dealingChannel.direct",
  },
] as const;

export const NETWORK_VENDORS = [
  {
    _id: "docomo",
    label: "Docomo",
  },
  {
    _id: "softbank",
    label: "Softbank",
  },
  {
    _id: "rakuten",
    label: "Rakuten",
  },
  {
    _id: "au",
    label: "AU",
  },
] as const;

export const DATA_SIM_V2 = [
  {
    _id: "200kbps",
    value: "200Kbps",
    saleDisplay: "200Kbps",
    supportDisplay: "200Kbps",
  },
  { _id: "1gb", value: "1GB", saleDisplay: "1GB", supportDisplay: "1GB" },
  { _id: "3gb", value: "3GB", saleDisplay: "3GB", supportDisplay: "3GB" },
  { _id: "5gb", value: "5GB", saleDisplay: "5GB", supportDisplay: "5GB" },
  { _id: "7gb", value: "7GB", saleDisplay: "7GB", supportDisplay: "7GB" },
  { _id: "10gb", value: "10GB", saleDisplay: "10GB", supportDisplay: "10GB" },
  { _id: "20gb", value: "20GB", saleDisplay: "20GB", supportDisplay: "20GB" },
  { _id: "25gb", value: "25GB", saleDisplay: "25GB", supportDisplay: "25GB" },
  {
    _id: "30gb_1gb_day",
    value: "30GB(1GB/day)",
    saleDisplay: "30GB(1GB/day)",
    supportDisplay: "30GB(1GB/day)",
  },
  { _id: "30gb", value: "30GB", saleDisplay: "30GB", supportDisplay: "30GB" },
  { _id: "35gb", value: "35GB", saleDisplay: "35GB", supportDisplay: "35GB" },
  { _id: "40gb", value: "40GB", saleDisplay: "40GB", supportDisplay: "40GB" },
  { _id: "50gb", value: "50GB", saleDisplay: "50GB", supportDisplay: "50GB" },
  {
    _id: "100gb",
    value: "100GB",
    saleDisplay: "100GB",
    supportDisplay: "100GB",
  },
  {
    _id: "100gb_3_3gb",
    value: "100GB (3,3GB)",
    saleDisplay: "100GB (3,3GB)",
    supportDisplay: "100GB (3,3GB)",
  },
  {
    _id: "200gb",
    value: "200GB",
    saleDisplay: "200GB",
    supportDisplay: "200GB",
  },
  {
    _id: "300gb",
    value: "300GB",
    saleDisplay: "300GB",
    supportDisplay: "300GB",
  },
  { _id: "full", value: "FULL", saleDisplay: "FULL", supportDisplay: "FULL" },
] as const;

export const DATA_PRODUCT = [
  { _id: "softbank", name: "SOFTBANK" },
  { _id: "softbank_received_calls", name: "SOFTBANK RECEIVED CALLS" },
  { _id: "docomo", name: "DOCOMO" },
  { _id: "rakuten", name: "RAKUTEN" },
  { _id: "rakuten_no_call", name: "RAKUTEN NO CALL" },
  { _id: "esim", name: "ESIM" },
  { _id: "pocket_auzeus", name: "POCKET AUZEUS" },
  { _id: "pocket_aux12", name: "POCKET AUX12" },
  { _id: "pocket_audock_5g", name: "POCKET AUDOCK 5G" },
  { _id: "pocket_glocalme_u3", name: "POCKET GLOCALME U3" },
  { _id: "pocket_l13", name: "POCKET L13" },
  { _id: "pocket_sim_sb_full", name: "POCKET SIM SB FULL" },
  { _id: "pocket_80gb", name: "POCKET 80GB" },
  { _id: "pocket_90gb_3gb_day", name: "POCKET 90GB (3GB/day)" },
  { _id: "pocket_100gb", name: "POCKET 100GB" },
  { _id: "pocket_150gb_5gb_day", name: "POCKET 150GB (5GB/day)" },
  { _id: "pocket_240gb_8gb_day", name: "POCKET 240GB (8GB/day)" },
  { _id: "pocket_wifi_no_sim", name: "CỤC POCKET WIFI (NO SIM )" },
  { _id: "simhotro", name: "SIMHOTRO" },
  { _id: "nhoguihang", name: "NHOGUIHANG" },
  { _id: "plan_change", name: "プラン変更" },
] as const;
