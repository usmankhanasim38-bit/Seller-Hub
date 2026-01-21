import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Space } from 'antd';

const TranslationTest = () => {
  const { t } = useTranslation();

  return (
    <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', margin: '20px' }}>
      <h3>Translation Test Component</h3>
      <Space direction="vertical">
        <p><strong>Dashboard:</strong> {t('navigation.dashboard')}</p>
        <p><strong>Orders:</strong> {t('navigation.orders')}</p>
        <p><strong>Settings:</strong> {t('navigation.settings')}</p>
        <Button type="primary">{t('buttons.save')}</Button>
        <Button>{t('buttons.cancel')}</Button>
      </Space>
    </div>
  );
};

export default TranslationTest;