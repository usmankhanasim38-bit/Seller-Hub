import React from "react";
import { Card, Table, Avatar, Typography } from "antd";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function TopSellingProductTable({ dataSource }) {
  const productColumns = [
    {
      title: "Product image",
      dataIndex: "image",
      key: "image",
      render: (src) => <Avatar shape="square" size={48} src={src} />,
    },
    {
      title: "Product Name",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Text strong>{text}</Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>{record.sku}</Text>
        </div>
      )
    },
    {
      title: "Revenue",
      dataIndex: "revenue",
      key: "revenue",
      render: (val) => (
        <span>
          <img src={saudiCurrencyBase64} style={{ width: 10, marginRight: 4 }} alt="" />
          {val}
        </span>
      ),
      sorter: (a, b) => a.revenue - b.revenue,
    },
    {
      title: "Orders",
      dataIndex: "orders",
      key: "orders",
      sorter: (a, b) => a.orders - b.orders,
    },
  ];

  return (
    <Card title="Top Selling Product" bordered={false} bodyStyle={{ padding: 0 }}>
      <Table 
        dataSource={dataSource} 
        columns={productColumns} 
        pagination={false} 
      />
    </Card>
  );
}

export default TopSellingProductTable;
