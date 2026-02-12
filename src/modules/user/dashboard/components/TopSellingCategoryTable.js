import React from "react";
import { Card, Table, Typography } from "antd";
import { saudiCurrencyBase64 } from "../../../../config/fakeData";

const { Text } = Typography;

function TopSellingCategoryTable({ dataSource }) {
  const categoryColumns = [
    { 
      title: "Category", 
      dataIndex: "name", 
      key: "name", 
      render: (text) => <Text style={{ fontSize: '14px', color: '#262626' }}>{text}</Text> 
    },
    { 
      title: "Revenue", 
      dataIndex: "revenue", 
      key: "revenue",
      sorter: (a, b) => a.revenue - b.revenue, // Added basic sorter function
      render: (val) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {/* Using flex ensures the icon and text are perfectly centered */}
          <img 
            src={saudiCurrencyBase64} 
            style={{ width: 10, marginRight: 6, display: 'block' }} 
            alt="SAR" 
          />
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
        bordered // <--- This adds the vertical grid lines seen in the screenshot
        rowKey="name" // Ensure you have a unique key, "name" works if unique
      />
    </Card>
  );
}

export default TopSellingCategoryTable;