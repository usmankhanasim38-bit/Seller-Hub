import React from "react";
import { useTranslation } from "react-i18next";

const Ranking = () => {
  const { t } = useTranslation();
  return <div>{t('ranking.title', 'Ranking')}</div>;
};

export default Ranking;
