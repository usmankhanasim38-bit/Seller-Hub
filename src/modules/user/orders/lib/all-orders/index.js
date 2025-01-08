import React, { useState } from "react";
import {
  Card,
  Table,
  Tag,
  Space,
  Button,
  DatePicker,
  Select,
  Typography,
} from "antd";
import { EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { ActionButton, FilterContainer } from "./style";
import ProductAnalysis from "./lib/product-detail";
import OrderDetail from "./lib/order-detail";

const { RangePicker } = DatePicker;
const { Option } = Select;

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
    marketplace: "Amazon",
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
    marketplace: "Shopify",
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
    marketplace: "eBay",
  },
];

const AllOrders = () => {
  const [selectedSkuPage, setSkuSelectedPage] = useState(false);
  // Handler functions
  const handleView = (record) => {
    console.log("Viewing order:", record.orderId);
  };

  const handleEdit = (record) => {
    // console.log("Editing order:", record.orderId);
  };

  const handleDelete = (record) => {
    console.log("Deleting order:", record.orderId);
  };

  // Columns configuration
  const columns = [
    {
      title: "SKU",
      dataIndex: "sku",
      key: "sku",
    },
    {
      title: "Marketplace SKU",
      dataIndex: "marketplaceSku",
      key: "marketplaceSku",
      render: (_, record) => `${record.marketplace} - ${record.sku}`,
      width: 200,
    },
    {
      title: "Order ID",
      dataIndex: "orderId",
      key: "orderId",
      render: (text) => (
        <Button
          type="link"
          onClick={() => window.open("https://www.google.com", "_blank")}
        >
          <Typography.Text underline>{text}</Typography.Text>
        </Button>
      ),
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
        const colorMap = {
          Completed: "green",
          Processing: "orange",
          Pending: "red",
        };
        return (
          <Tag color={colorMap[text]} className="status-tag">
            {text}
          </Tag>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="small">
          <ActionButton
            type="primary"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
          />
          <ActionButton
            type="default"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <ActionButton
            type="default"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
          />
        </Space>
      ),
    },
  ];

  return (
    <>
      {selectedSkuPage ? (
        <>
          <ProductAnalysis setSkuSelectedPage={setSkuSelectedPage} />
        </>
      ) : (
        <>
          <OrderDetail setSkuSelectedPage={setSkuSelectedPage} />
        </>
      )}

      {/* <Card
        title="All Orders"
        bordered={false}
        extra={
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <Select
              mode="multiple"
              placeholder="Marketplace"
              style={{ width: 200 }}
            >
              <Option value="amazon">Amazon</Option>
              <Option value="walmart">Walmart</Option>
              <Option value="shopify">Shopify</Option>
              <Option value="noon">Noon</Option>
            </Select>

            <Select placeholder="Order Type" style={{ width: 160 }}>
              <Option value="online">Online</Option>
              <Option value="retail">Retail</Option>
            </Select>

            <Select placeholder="Status" style={{ width: 160 }}>
              <Option value="completed">Completed</Option>
              <Option value="processing">Processing</Option>
              <Option value="pending">Pending</Option>
            </Select>
          </div>
        }
      >
        <Table
          dataSource={data}
          columns={columns}
          pagination={{ pageSize: 5 }}
          bordered
          scroll={{ x: "max-content" }}
        />
      </Card> */}
    </>
  );
};

export default AllOrders;
