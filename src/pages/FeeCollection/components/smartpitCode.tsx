import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import FeeImportTab from "./FeeImportTab";

const SmartpitCodeTab = () => {
  const { t } = useTranslation();
  const description = useMemo(
    () =>
      t("feeCollection.import.description", {
        defaultValue: 'Upload sheet "Data" (or the first sheet) with columns: {{columns}}.',
        columns: "SMARTPIT, SMARTPIT ID",
      }),
    [t]
  );

  return (
    <FeeImportTab
      columns={[
        { key: "smartpit", header: "SMARTPIT", width: 160 },
        { key: "smartpitId", header: "SMARTPIT ID", width: 160 },
      ]}
      templateFileName="smartpit_code_template.xlsx"
      description={description}
    />
  );
};

export default SmartpitCodeTab;
