import React from "react";
import { useTranslation } from "react-i18next";

const TopLoosers = () => {
  const { t } = useTranslation();
  return <div>{t('topLoosers.title', 'TopLoosers')}</div>;
};

export default TopLoosers;
