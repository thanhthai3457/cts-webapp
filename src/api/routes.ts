export const ApiRoutes = {
  support: {
    getPendingOrders: 'orders/support/pending',
    getSupportPendingOrders: 'draft-orders/support/pending',
    createDraftOrder: 'draft-orders/draft-order',
    updateDraftOrder: (id: string | number) => `draft-orders/${id}/full-update`,
    getSupportJapanOrders: 'supports/orders/support-japan',
  },
  accounts: {
    getSales: 'accounts/sales',
  },
  auth: {
    login: '/auth/login',
    refresh: '/auth/refresh',
  },
  orders: {
    getJapanTeamOrders: 'orders/japanteam',
    searchForRequest: 'orders/search/for-request',
    getJapanOrders: 'orders/japan',
    updateJapanSimPhoneNumber: 'orders/japan/sim-phone-number',
    updateJapanTrackingNumber: 'orders/japan/tracking-number',
    sendJapanOrderToSupport: 'orders/japan/send-to-support',
    updateJapanOrderStatus: 'orders/japan/change-status',
    assistantCheckHistory: 'orders/assistant/check-history',
  },
  requests: {
    getRequests: 'requests',
    createReturn: 'requests/return',
    createHandle: 'requests/handle',
    getSupportReturnRequests: 'requests/return/support',
    getJapanReturnRequests: 'requests/return/japan',
    getSupportHandlingRequests: 'requests/handle/support',
    getJapanHandlingRequests: 'requests/handle/japan',
    approveSupportReturn: 'requests/return/support/approve',
    approveJapanReturn: 'requests/return/japan/approve',
    approveSupportHandle: 'requests/handle/support/approve',
    approveJapanHandle: 'requests/handle/japan/approve',
    cancelRequest: 'requests/cancel',
  },
  billing: {
    getCollectFees: 'billing/collect-fees',
    getOwnBillingOrders: 'billing/your-own-billing-order',
    getCharges: 'billing/charges',
    postOrderBilling: 'billing/order-billing',
    markCollectFailed: 'billing/order/collect-failed',
  },
  sim: {
    createSims: 'sims',
    getSims: 'sims',
    getCount: 'sims/count',
    getTodayInputed: 'sims/today-inputed-sim',
    search: 'sims/search',
  },
} as const

type ValueOf<T> = T[keyof T]

export type ApiRoute = ValueOf<ValueOf<typeof ApiRoutes>>
