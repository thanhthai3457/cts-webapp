import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import FeeImportTab from "./FeeImportTab";

const CallFeeTab = () => {
  const { t } = useTranslation();
  const description = useMemo(
    () =>
      t("feeCollection.import.description", {
        defaultValue: 'Upload sheet "Data" (or the first sheet) with columns: {{columns}}.',
        columns: "SDT, Số tiền",
      }),
    [t]
  );

  return (
    <FeeImportTab
      columns={[
        { key: "phoneNumber", header: "SDT", width: 180 },
        { key: "amount", header: "Số tiền", width: 140, type: "number" },
      ]}
      templateFileName="call_fee_template.xlsx"
      description={description}
    />
  );
};

export default CallFeeTab;
