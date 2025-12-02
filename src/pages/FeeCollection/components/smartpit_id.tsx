import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import FeeImportTab from "./FeeImportTab";

const SmartpitIdTab = () => {
  const { t } = useTranslation();
  const description = useMemo(
    () =>
      t("feeCollection.import.description", {
        defaultValue: 'Upload sheet "Data" (or the first sheet) with columns: {{columns}}.',
        columns: "ID SMARTPIT, Số tiền",
      }),
    [t]
  );

  return (
    <FeeImportTab
      columns={[
        { key: "smartpitId", header: "ID SMARTPIT", width: 180 },
        { key: "amount", header: "Số tiền", width: 140, type: "number" },
      ]}
      templateFileName="smartpit_id_template.xlsx"
      description={description}
    />
  );
};

export default SmartpitIdTab;
