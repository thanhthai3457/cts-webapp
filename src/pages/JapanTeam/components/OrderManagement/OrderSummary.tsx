import { Package } from 'lucide-react'

interface OrderSummaryProps {
  totalOrders: number
}

const OrderSummary = ({ totalOrders }: OrderSummaryProps) => {
  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
      <div className="flex items-start gap-3">
        <Package className="text-blue-600 mt-1" size={20} />
        <div className="flex-1">
          <p className="text-blue-900 font-semibold">
            Tổng cộng: <span className="text-blue-700">{totalOrders}</span> đơn hàng cần xử lý
          </p>
          <p className="text-blue-700 text-sm mt-1">
            Thay đổi trạng thái để tự động phân loại đơn hàng vào các bảng tương ứng
          </p>
        </div>
      </div>
    </div>
  )
}

export default OrderSummary
