import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type JapanTeamOrder } from '../../../../api/orders'

interface OrderSectionWithPaginationProps {
  title: string
  orders: JapanTeamOrder[]
  borderColor: 'yellow' | 'green' | 'red'
  sectionId?: string
  ordersPerPage?: number
}

const colorClasses = {
  yellow: {
    border: 'border-yellow-400',
    bg: 'bg-yellow-50',
    text: 'text-yellow-900',
    button: 'bg-yellow-600 hover:bg-yellow-700 text-white',
  },
  green: {
    border: 'border-green-400',
    bg: 'bg-green-50',
    text: 'text-green-900',
    button: 'bg-green-600 hover:bg-green-700 text-white',
  },
  red: {
    border: 'border-red-400',
    bg: 'bg-red-50',
    text: 'text-red-900',
    button: 'bg-red-600 hover:bg-red-700 text-white',
  },
}

export const OrderSectionWithPagination = ({
  title,
  orders,
  borderColor,
  sectionId,
  ordersPerPage = 15,
}: OrderSectionWithPaginationProps) => {
  const [currentPage, setCurrentPage] = useState(1)
  const colors = colorClasses[borderColor]

  const totalPages = Math.ceil(orders.length / ordersPerPage)
  const startIndex = (currentPage - 1) * ordersPerPage
  const endIndex = startIndex + ordersPerPage
  const currentOrders = orders.slice(startIndex, endIndex)

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1))
  }

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
  }

  return (
    <div
      id={sectionId}
      className={`border ${colors.border} rounded-lg overflow-hidden mb-6 scroll-mt-4`}
    >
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
          <>
            <div className="space-y-2">
              {currentOrders.map((order) => (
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

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors ${
                    currentPage === 1
                      ? 'text-gray-400 cursor-not-allowed'
                      : `${colors.button}`
                  }`}
                >
                  <ChevronLeft size={16} />
                  <span className="text-sm font-medium">Trước</span>
                </button>

                <span className="text-sm text-gray-600">
                  Trang {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-md transition-colors ${
                    currentPage === totalPages
                      ? 'text-gray-400 cursor-not-allowed'
                      : `${colors.button}`
                  }`}
                >
                  <span className="text-sm font-medium">Sau</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
