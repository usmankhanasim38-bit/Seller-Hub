import React from "react";
import { Card, Table, Tag } from "antd";
import styled from "styled-components";

// Sample Data
const data = [
  {
    key: "1",
    sku: "SKU12345",
    orderId: "ORD001",
    itemName: "Super-Kleer KC Beer and Wine Clarifier",
    quantity: 5,
    price: "$20",
    tax: "$2",
    total: "$22",
    customer: "John Doe",
    orderType: "Online",
    status: "Processing",
  },
  {
    key: "2",
    sku: "SKU54321",
    orderId: "ORD002",
    itemName: "Certified Organic Lentils",
    quantity: 3,
    price: "$15",
    tax: "$1.5",
    total: "$16.5",
    customer: "Jane Smith",
    orderType: "Retail",
    status: "Completed",
  },
  {
    key: "3",
    sku: "SKU67890",
    orderId: "ORD003",
    itemName: "Curl Factory 8Pcs Hair Care Kit",
    quantity: 2,
    price: "$30",
    tax: "$3",
    total: "$33",
    customer: "Alice Brown",
    orderType: "Online",
    status: "Pending",
  },
];

// Table Columns
const columns = [
  {
    title: "SKU",
    dataIndex: "sku",
    key: "sku",
  },
  {
    title: "Order ID",
    dataIndex: "orderId",
    key: "orderId",
  },
  {
    title: "Item Name",
    dataIndex: "itemName",
    key: "itemName",
  },
  {
    title: "Quantity",
    dataIndex: "quantity",
    key: "quantity",
  },
  {
    title: "Price",
    dataIndex: "price",
    key: "price",
  },
  {
    title: "Tax",
    dataIndex: "tax",
    key: "tax",
  },
  {
    title: "Total",
    dataIndex: "total",
    key: "total",
  },
  {
    title: "Customer",
    dataIndex: "customer",
    key: "customer",
  },
  {
    title: "Order Type",
    dataIndex: "orderType",
    key: "orderType",
    render: (text) => (
      <Tag color={text === "Online" ? "blue" : "green"}>{text}</Tag>
    ),
  },
  {
    title: "Status",
    dataIndex: "status",
    key: "status",
    render: (text) => {
      let color = "default";
      if (text === "Completed") color = "green";
      else if (text === "Processing") color = "orange";
      else if (text === "Pending") color = "red";

      return (
        <Tag color={color} className="status-tag">
          {text}
        </Tag>
      );
    },
  },
];

// Component
const NewOrders = () => {
  return (
    <Card title="New Orders" bordered={false} style={{ marginBottom: 24 }}>
      <Table
        dataSource={data}
        columns={columns}
        pagination={{ pageSize: 5 }}
        bordered
      />
    </Card>
  );
};

export default NewOrders;
