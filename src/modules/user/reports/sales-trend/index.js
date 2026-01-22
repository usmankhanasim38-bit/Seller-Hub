import React from "react";
import { useTranslation } from "react-i18next";

const SalesTrend = () => {
  const { t } = useTranslation();
  return <div>{t('salesTrend.title', 'SalesTrend')}</div>;
};

export default SalesTrend;
