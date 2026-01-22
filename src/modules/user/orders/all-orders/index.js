import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  Table,
  Tag,
  Space,
  Button,
  DatePicker,
  Select,
  Typography,
  message,
} from "antd";
import { EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { ActionButton, FilterContainer } from "./style";
import ProductAnalysis from "./product-analysis/product-analysis";
import OrderDetail from "./order-list/order-list";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../../apis";
import { ConvertParams } from "../../../../config";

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

const AllOrders = ({ userData }) => {
  const { t } = useTranslation();
  const [selectedSkuPage, setSkuSelectedPage] = useState(false);

  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
    amazon_order_id: "",
  });

  // useEffect(() => {
  //   getAllOrderList({
  //     page: page,
  //     "per-page": perPage,
  //     start_date: filterData?.start_date,
  //     end_date: filterData?.end_date,
  //     marketplace_id: userData?.marketplace_id,
  //     seller_type: userData?.seller_type,
  //     // amazon_order_id: filterData?.amazon_order_id,
  //   });
  // }, [filterData]);

  const getAllOrderList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `new-order-list${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setTotalPage(response?.data?.pagination?.totalCount);
      setData(response?.data?.records || []);
    } else {
      setData([]);
      message.warning(response?.message);
    }
    setLoading(false);
  };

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
      title: t('allOrders.sku', 'SKU'),
      dataIndex: "sku",
      key: "sku",
    },
    {
      title: t('allOrders.marketplaceSku', 'Marketplace SKU'),
      dataIndex: "marketplaceSku",
      key: "marketplaceSku",
      render: (_, record) => `${record.marketplace} - ${record.sku}`,
      width: 200,
    },
    {
      title: t('allOrders.orderId', 'Order ID'),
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
      title: t('allOrders.itemName', 'Item Name'),
      dataIndex: "itemName",
      key: "itemName",
    },
    {
      title: t('allOrders.quantity', 'Quantity'),
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: t('allOrders.price', 'Price'),
      dataIndex: "price",
      key: "price",
    },
    {
      title: t('allOrders.tax', 'Tax'),
      dataIndex: "tax",
      key: "tax",
    },
    {
      title: t('allOrders.total', 'Total'),
      dataIndex: "total",
      key: "total",
    },
    {
      title: t('allOrders.customer', 'Customer'),
      dataIndex: "customer",
      key: "customer",
    },
    {
      title: t('allOrders.orderType', 'Order Type'),
      dataIndex: "orderType",
      key: "orderType",
      render: (text) => (
        <Tag color={text === "Online" ? "blue" : "green"}>{text}</Tag>
      ),
    },
    {
      title: t('allOrders.status', 'Status'),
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
      title: t('allOrders.actions', 'Actions'),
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
          <ProductAnalysis
            userData={userData}
            loading={loading}
            data={data}
            setSkuSelectedPage={setSkuSelectedPage}
          />
        </>
      ) : (
        <>
          <OrderDetail
            userData={userData}
            loading={loading}
            data={data}
            setSkuSelectedPage={setSkuSelectedPage}
          />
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
