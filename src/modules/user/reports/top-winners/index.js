import React from "react";
import { useTranslation } from "react-i18next";

const TopWinners = () => {
  const { t } = useTranslation();
  return <div>{t('topWinners.title', 'TopWinners')}</div>;
};

export default TopWinners;
