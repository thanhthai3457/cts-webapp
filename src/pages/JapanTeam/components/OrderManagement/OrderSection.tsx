import { type JapanTeamOrder } from '../../../../api/orders'

interface OrderSectionProps {
  title: string
  orders: JapanTeamOrder[]
  borderColor: 'yellow' | 'green' | 'red'
}

const colorClasses = {
  yellow: {
    border: 'border-yellow-400',
    bg: 'bg-yellow-50',
    text: 'text-yellow-900',
  },
  green: {
    border: 'border-green-400',
    bg: 'bg-green-50',
    text: 'text-green-900',
  },
  red: {
    border: 'border-red-400',
    bg: 'bg-red-50',
    text: 'text-red-900',
  },
}

const OrderSection = ({ title, orders, borderColor }: OrderSectionProps) => {
  const colors = colorClasses[borderColor]

  return (
    <div className={`border ${colors.border} rounded-lg overflow-hidden mb-6`}>
      <div className={`${colors.bg} px-4 py-3 flex items-center justify-between`}>
        <h2 className={`font-semibold ${colors.text}`}>{title}</h2>
        <span className={`${colors.text} font-medium`}>{orders.length} đơn</span>
      </div>
      <div className="bg-white p-4">
        {orders.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            Không có đơn hàng nào trong danh sách này
          </p>
        ) : (
          <div className="space-y-2">
            {/* Order items will be displayed here later */}
            {orders.map((order) => (
              <div
                key={order._id}
                className="border border-gray-200 rounded p-3 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">
                      {order.orderCode || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {order.customerName || 'Unknown'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-500">{order.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default OrderSection
