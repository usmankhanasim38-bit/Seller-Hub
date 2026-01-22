import React from "react";
import { useTranslation } from "react-i18next";

const Top10 = () => {
  const { t } = useTranslation();
  return <div>{t('top10.title', 'Top10')}</div>;
};

export default Top10;
