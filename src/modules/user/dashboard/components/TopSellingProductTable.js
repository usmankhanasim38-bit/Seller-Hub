import React from "react";
import { Card, Table, Typography } from "antd";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function TopSellingProductTable({ dataSource }) {
  const productColumns = [
    {
      title: "Product image",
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
          <span style={{ color: '#262626', fontWeight: 700, fontSize: '12.5px',}}>Product Name</span>
          <span style={{ fontSize: '12px', color: '#9CA3AF', fontWeight: 'normal', marginTop: 2 }}>SKU Code</span>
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
      title: "Revenue",
      dataIndex: "revenue",
      key: "revenue",
      render: (val, record) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {record.currency && <span style={{ marginRight: 4 }}>{record.currency}</span>}
          <span style={{ fontSize: '14px', color: '#262626' }}>{val}</span>
        </div>
      ),
      sorter: (a, b) => a.revenue - b.revenue,
    },
    {
      title: "Orders",
      dataIndex: "orders",
      key: "orders",
      render: (val) => <span style={{ fontSize: '14px', color: '#262626' }}>{val}</span>,
      sorter: (a, b) => a.orders - b.orders,
    },
  ];

  return (
    <Card bordered={false} bodyStyle={{ padding: "0 0 20px 0" }} style={{ minHeight: '100%' }}>
      <h3 style={{ 
        padding: "20px 24px 10px 24px", 
        margin: 0, 
        color: "#757575", 
        fontSize: '16px', 
        fontWeight: 400 
      }}>
        Top Selling Product
      </h3>
      
      <Table 
        dataSource={dataSource} 
        columns={productColumns} 
        pagination={false} 
        bordered
        rowKey="product_id"
        locale={{ emptyText: 'No data available' }}
      />
    </Card>
  );
}

export default TopSellingProductTable;