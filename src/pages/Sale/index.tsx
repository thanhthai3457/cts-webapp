import { useState } from "react";
import { DollarSign, Package, Plus } from "lucide-react";
import SaleCollectionContent from "./components/SaleCollectionContent";
import SaleReturnSIMContent from "./components/SaleReturnSIMContent";
import "./index.css";
import SaleProcessSIMContent from "./components/SaleProcessSIMContent";
import SaleCreateOrder from "./components/SaleCreateOrder";
import { Box } from "@mui/material";

const Sale = () => {
  const [saleSubTab, setSaleSubTab] = useState<
    "order" | "collection" | "return" | "process" | "summary"
  >("order");

  return (
    <Box sx={{ px: { xs: 2, md: 4 }, py: { xs: 2 }, bgcolor: "#f5f5f7", minHeight: "100%" }}>
      <div className="mx-auto sale-component">
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setSaleSubTab("order")}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
                saleSubTab === "order"
                  ? "border-b-2 border-blue-500 text-blue-600 bg-blue-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Plus size={20} />
              Lên đơn
            </button>
            <button
              onClick={() => setSaleSubTab("collection")}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
                saleSubTab === "collection"
                  ? "border-b-2 border-green-500 text-green-600 bg-green-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <DollarSign size={20} />
              Thu cước
            </button>
            <button
              onClick={() => setSaleSubTab("return")}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
                saleSubTab === "return"
                  ? "border-b-2 border-red-500 text-red-600 bg-red-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Package size={20} />
              Báo trả SIM
            </button>
            <button
              onClick={() => setSaleSubTab("process")}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
                saleSubTab === "process"
                  ? "border-b-2 border-red-500 text-red-600 bg-red-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Package size={20} />
              Xử lý SIM
            </button>
            <button
              onClick={() => setSaleSubTab("summary")}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition ${
                saleSubTab === "summary"
                  ? "border-b-2 border-red-500 text-red-600 bg-red-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <Package size={20} />
              Tổng kết
            </button>
          </div>
        </div>

        {saleSubTab === "order" && <SaleCreateOrder />}

        {saleSubTab === "collection" && <SaleCollectionContent />}

        {saleSubTab === "return" && <SaleReturnSIMContent />}

        {saleSubTab === "process" && <SaleProcessSIMContent />}

        {saleSubTab === "summary" && <div>Sale Summary Content</div>}
      </div>
    </Box>
  );
};

export default Sale;
