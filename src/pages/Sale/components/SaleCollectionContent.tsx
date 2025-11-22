const SaleCollectionContent = () => {
  const today = new Date();
  const currentMonthDisplay = `${String(today.getMonth() + 1).padStart(
    2,
    "0"
  )}/${today.getFullYear()}`;

  return (
    <div className="max-w-6xl mx-auto">
      <h3 className="text-2xl font-bold mb-6 text-gray-700">
        Thu Cước - Tháng {currentMonthDisplay}
      </h3>

      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded">
        <p className="text-yellow-800 font-medium text-lg">
          ⚠️ Cần thu tiền tháng này:{" "}
          <span className="font-bold">{0}</span> khách hàng
        </p>
        <p className="text-yellow-700 text-sm mt-2">
          Danh sách này hiển thị khách hàng chưa điền số tiền thu ở tab THU CƯỚC
          chính
        </p>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 <strong>Lưu ý:</strong> Để đánh dấu đã thu tiền cho khách hàng, vui
          lòng vào tab <strong>THU CƯỚC</strong> chính và điền số tiền vào cột
          tháng tương ứng.
        </p>
      </div>
    </div>
  );
};

export default SaleCollectionContent;
