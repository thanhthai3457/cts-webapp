import { useState } from "react";
import { ViewToggle, type ViewMode } from "./ViewToggle";
import { OrderSectionVertical } from "./OrderSectionVertical";
import { useJapanOrdersQuery } from "../../../../api/orders/queries";
import { OrderSectionTabs } from "./OrderSectionTabs";

export const OrderManagement = () => {
  const [viewMode, setViewMode] = useState<ViewMode>("tab");
  const [pendingPage, setPendingPage] = useState(1);
  const [providedPage, setProvidedPage] = useState(1);
  const [expiredPage, setExpiredPage] = useState(1);

  const { data: pendingData, isLoading: isPendingLoading } = useJapanOrdersQuery("PENDING", pendingPage);
  const { data: providedData, isLoading: isProvidedLoading } = useJapanOrdersQuery("PROVIDED", providedPage);
  const { data: expiredData, isLoading: isExpiredLoading } = useJapanOrdersQuery("EXPIRED", expiredPage);

  return (
    <>
      <div className="flex justify-end mb-4">
        <ViewToggle viewMode={viewMode} onViewModeChange={setViewMode} />
      </div>

      {viewMode === "tab" ? (
        <OrderSectionTabs
          pendingData={pendingData}
          providedData={providedData}
          expiredData={expiredData}
          pendingLoading={isPendingLoading}
          providedLoading={isProvidedLoading}
          expiredLoading={isExpiredLoading}
          onPendingPageChange={setPendingPage}
          onProvidedPageChange={setProvidedPage}
          onExpiredPageChange={setExpiredPage}
        />
      ) : (
        <OrderSectionVertical
          pendingData={pendingData}
          providedData={providedData}
          expiredData={expiredData}
          pendingLoading={isPendingLoading}
          providedLoading={isProvidedLoading}
          expiredLoading={isExpiredLoading}
          onPendingPageChange={setPendingPage}
          onProvidedPageChange={setProvidedPage}
          onExpiredPageChange={setExpiredPage}
        />
      )}
    </>
  );
};
