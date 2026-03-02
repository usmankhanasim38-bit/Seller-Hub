import React from "react";
import { Card, Table, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function TopSellingCategoryTable({ dataSource }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const categoryColumns = [
    { 
      title: t('dashboard.tables.category'), 
      dataIndex: "category", 
      key: "category", 
      render: (text) => <Text style={{ fontSize: '14px', color: '#262626' }}>{text}</Text> 
    },
    { 
      title: t('dashboard.tables.revenue'), 
      dataIndex: "revenue", 
      key: "revenue",
      sorter: (a, b) => a.revenue - b.revenue,
      render: (val, record) => {
        const normalizedCurrency = record.currency?.toLowerCase().trim();
        const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
        
        return (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {record.currency && (
              isSAR ? (
                <img 
                  src={saudiCurrencyBase64} 
                  style={{ width: 10, [isRTL ? 'marginLeft' : 'marginRight']: 6, display: 'block' }} 
                  alt="SAR" 
                />
              ) : (
                <span style={{ [isRTL ? 'marginLeft' : 'marginRight']: 4 }}>{record.currency}</span>
              )
            )}
            <span style={{ fontSize: '14px', color: '#262626' }}>{val}</span>
          </div>
        );
      },
    },
    { 
      title: t('dashboard.tables.orders'), 
      dataIndex: "orders", 
      key: "orders", 
      sorter: (a, b) => a.orders - b.orders,
      render: (val) => <span style={{ fontSize: '14px', color: '#262626' }}>{val}</span> 
    },
  ];

  return (
    <Card  
      bordered={false} 
      style={{height: '100%', fontFamily: 'Inter, sans-serif'}}
    >
      <p style={{marginBottom: 11, marginTop: 24, marginInline: 12, color: "#757575", fontSize: '14px'}}>{t('dashboard.tables.topSellingCategory')}</p>
      <Table 
        key={dataSource?.map(c => c.category_id).join(',') || 'empty'}
        dataSource={dataSource || []} 
        columns={categoryColumns} 
        pagination={false} 
        bordered
        rowKey="category_id"
        locale={{ emptyText: t('dashboard.charts.noDataAvailable') }}
      />
    </Card>
  );
}

export default TopSellingCategoryTable;