import React from "react";
import { Card, Table, Typography } from "antd";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function TopSellingCategoryTable({ dataSource }) {
  const categoryColumns = [
    { 
      title: "Category", 
      dataIndex: "category", 
      key: "category", 
      render: (text) => <Text style={{ fontSize: '14px', color: '#262626' }}>{text}</Text> 
    },
    { 
      title: "Revenue", 
      dataIndex: "revenue", 
      key: "revenue",
      sorter: (a, b) => a.revenue - b.revenue,
      render: (val, record) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {record.currency && <span style={{ marginRight: 4 }}>{record.currency}</span>}
          <span style={{ fontSize: '14px', color: '#262626' }}>{val}</span>
        </div>
      ),
    },
    { 
      title: "Orders", 
      dataIndex: "orders", 
      key: "orders", 
      sorter: (a, b) => a.orders - b.orders,
      render: (val) => <span style={{ fontSize: '14px', color: '#262626' }}>{val}</span> 
    },
  ];

  return (
    <Card  
      bordered={false} 
      style={{height: '100%'}}
    >
      <p style={{marginBottom: 11, marginTop: 24, marginLeft: 12, color: "#757575", fontSize: '14px'}}>Top Selling Category</p>
      <Table 
        dataSource={dataSource} 
        columns={categoryColumns} 
        pagination={false} 
        bordered
        rowKey="category_id"
      />
    </Card>
  );
}

export default TopSellingCategoryTable;