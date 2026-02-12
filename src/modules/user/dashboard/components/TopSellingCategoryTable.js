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
      render: (text) => <Text style={{ fontSize: '13px'}}>{text}</Text> 
    },
    { 
      title: "Revenue", 
      dataIndex: "revenue", 
      key: "revenue",
      render: (val) => (
        <span style={{ fontSize: '13px'}}>
          <img src={saudiCurrencyBase64} style={{ width: 9, marginRight: 4 }} alt="" />
          {val}
        </span>
      ),
      sorter: true 
    },
    { 
      title: "Orders", 
      dataIndex: "orders", 
      key: "orders", 
      sorter: true, 
      render: (val) => <span style={{ fontSize: '13px'}}>{val}</span> 
    },
  ];

  return (
    <Card title="Top Selling Category" bordered={false} bodyStyle={{ padding: 0 }}>
      <Table 
        dataSource={dataSource} 
        columns={categoryColumns} 
        pagination={false} 
        size="small"
      />
    </Card>
  );
}

export default TopSellingCategoryTable;
