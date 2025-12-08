export enum EOrderInitial {
  HAVE_INITIAL = "HAVE_INITIAL",
  NO_INITIAL = "NO_INITIAL",
}

export interface CreateOrderDTO {
  saleId: string;
  affiliateNumber: string;
  productPackageId: string;
  simDcmPlanId: string;
  callOptionId: string;
  monthlyFee: number;
  zairyuCards: any;
  dealingChannel: string;
  quantity: number;
  codPayment: number;
  cost: number;
  startCollectFee: string;
  customerName: string;
  address: string;
  addressImage?: any;
  customerPhoneNumber: string;
  oldCustomerPhoneNumber: string;
  customerKind: string;
  receiveDate: string;
  deliveryTime: string;
  customerContactInformation: string;
  billImages: any;
  orderSupporters: string;
  durationPackage: number;
  durationPackageOther?: number;
  notice: string;
  customerType: string;
  initial: string;
  pukCode: string;
  checkGB: string;
}

export interface Order {
  orderCode: string;
  draftId: string;
  relatedOrderCodes: string[];
  step: OrderStep;
  status: OrderStatus;
  version: number;
  // ========== SUPPORT ==========
  registrationType: string;
  productType: string;
  customerName: string;
  productPackageId: string;
  simDcmPlanId: string;
  callOptionId: string;
  activeDate: number | null;
  simExpiration: number | null;
  simExpirationNumber: string | null;
  simExpirationText: string;
  deliveryMethod: string;
  codPayment: number;
  zairyuCardKeys: string[];
  notice: string;
  totalStartPayment: number | null;
  monthlyFee: number;
  promotionCode: string;
  // ========== JAPAN ==========
  simPhoneNumber: string;
  iccid: string;
  imei: string;
  trackingNumber: string;

  isDeleted: boolean;
  deletedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface SimReturnRecord {
  id: string;
  orderCode: string;
  customerName: string;
  phoneNumber: string;
  reason?: string;
  note?: string;
  status: "pending" | "confirmed" | "completed" | string;
  reportedBy: string;
  createdAt: string;
}

export enum OrderStep {
  SALE = "SALE",
  SUPPORT = "SUPPORT",
  JAPAN = "JAPAN",
  COLLECTION = "COLLECTION",
  DONE = "DONE",
  CANCELLED = "CANCELLED",
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PROVIDED = 'PROVIDED',
  EXPIRED = 'EXPIRED',
  PROCESSING = 'PROCESSING',
  CONFIRMED = 'CONFIRMED',
  REJECTED = 'REJECTED',
}
