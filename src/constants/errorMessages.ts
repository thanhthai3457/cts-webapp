export const ERROR_MESSAGES = {
  E01: {
    vi: 'Không tồn tại đơn hàng có gắn với sim này.',
    en: 'No order is linked with this SIM/ICCID/IMEI.',
    jp: 'このSIM/ICCID/IMEIに紐づく注文は存在しません。',
  },
};

export type ErrorCode = keyof typeof ERROR_MESSAGES;
