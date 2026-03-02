import React from "react";
import { Card, Table, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function TopSellingProductTable({ dataSource }) {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const productColumns = [
    {
      title: t('dashboard.tables.productImage'),
      dataIndex: "image_url",
      key: "image_url",
      width: 120,
      align: "center",
      render: (src) => (
        <img 
          src={src || "https://via.placeholder.com/48"} 
          alt="product" 
          style={{ 
            width: 48, 
            height: 48, 
            objectFit: 'cover', 
            borderRadius: 2,
            display: 'block',
            margin: '0 auto'
          }} 
        />
      ),
    },
    {
      // CHANGE 1: Multi-line Header (Product Name + SKU Code)
      title: (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.3' }}>
          <span style={{ color: '#262626', fontWeight: 700, fontSize: '12.5px',}}>{t('dashboard.tables.productName')}</span>
          <span style={{ fontSize: '12px', color: '#9CA3AF', fontWeight: 'normal', marginTop: 2 }}>{t('dashboard.tables.skuCode')}</span>
        </div>
      ),
      dataIndex: "name",
      key: "name",
      className: "product-name-column",
      render: (text, record) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Text style={{ fontSize: '14px', color: '#262626', fontWeight: 500 }}>
            {text}
          </Text>
          <Text style={{ fontSize: '13px', color: '#9CA3AF' }}>
            {record.sku || "-"}
          </Text>
        </div>
      )
    },
    {
      title: t('dashboard.tables.revenue'),
      dataIndex: "revenue",
      key: "revenue",
      render: (val, record) => {
        const normalizedCurrency = record.currency?.toLowerCase().trim();
        const isSAR = normalizedCurrency === 'sar' || normalizedCurrency === 'riyal';
        
        return (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {record.currency && (
              isSAR ? (
                <img 
                  src={saudiCurrencyBase64} 
                  style={{ width: 10, [isRTL ? 'marginLeft' : 'marginRight']: 6 }} 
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
      sorter: (a, b) => a.revenue - b.revenue,
    },
    {
      title: t('dashboard.tables.orders'),
      dataIndex: "orders",
      key: "orders",
      render: (val) => <span style={{ fontSize: '14px', color: '#262626' }}>{val}</span>,
      sorter: (a, b) => a.orders - b.orders,
    },
  ];

  return (
    <Card bordered={false} bodyStyle={{ padding: "0 0 20px 0" }} style={{ minHeight: '100%', fontFamily: 'Inter, sans-serif' }}>
      <h3 style={{ 
        padding: "20px 24px 10px 24px", 
        margin: 0, 
        color: "#757575", 
        fontSize: '14px', 
        fontWeight: 400 
      }}>
        {t('dashboard.tables.topSellingProduct')}
      </h3>
      
      <Table 
        key={dataSource?.map(p => p.product_id).join(',') || 'empty'}
        dataSource={dataSource || []} 
        columns={productColumns} 
        pagination={false} 
        bordered
        rowKey="product_id"
        locale={{ emptyText: t('dashboard.charts.noDataAvailable') }}
      />
    </Card>
  );
}

export default TopSellingProductTable;