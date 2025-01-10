import React, { useEffect, useState } from "react";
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
  Flex,
} from "antd";
import { EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { ActionButton } from "../style";
import { render } from "@testing-library/react";

import dayjs from "dayjs";
import { MakeApiCall } from "../../../../../../apis";
import { ConvertParams, PaginationConfig } from "../../../../../../config";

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

const OrderDetail = ({ setSkuSelectedPage, userData }) => {
  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
    marketplace_id: userData?.marketplace_id,
    seller_type: userData?.seller_type,
    order_status: null,
  });

  console.log("filterData", filterData, userData, "userData");

  useEffect(() => {
    getAllOrderList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: filterData?.marketplace_id,
      seller_type: filterData?.seller_type,
      order_status: filterData?.order_status,
    });
  }, [filterData]);

  const getAllOrderList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `all-order-list${ConvertParams(data)}`,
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
      title: "SKU",
      dataIndex: "sku",
      key: "sku",
      render: (text) => (
        <Button
          type="link"
          onClick={() => {
            setSkuSelectedPage(true);
          }}
          className="ms-n4"
          disabled={true}
        >
          <Typography.Text underline>{text}</Typography.Text>
        </Button>
      ),
    },
    {
      title: "Marketplace SKU",
      dataIndex: "marketplaceSku",
      key: "marketplaceSku",
      render: (_, record) => (
        <>
          <Flex>
            <Typography.Text className="me-4" strong>
              {record.marketplace}
            </Typography.Text>
            -<Typography.Text>{record.sku}</Typography.Text>
          </Flex>
        </>
      ),
      // width: 200,
    },
    {
      title: "Order ID",
      dataIndex: "amazon_order_id",
      key: "amazon_order_id",
      render: (text) => (
        <Button
          type="link"
          disabled={true}
          onClick={() => window.open("https://www.google.com", "_blank")}
        >
          <Typography.Text underline>{text}</Typography.Text>
        </Button>
      ),
    },
    {
      title: "Item Name",
      dataIndex: "product_name",
      key: "product_name",
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: "Price",
      dataIndex: "item_price",
      key: "item_price",
      render: (text) => "$" + text,
    },

    {
      title: "Status",
      dataIndex: "order_status",
      key: "order_status",
      render: (text) => {
        const colorMap = {
          Shipped: "green",
          Cancelled: "red",
          Pending: "warning",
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
    <Card
      title="All Orders"
      bordered={false}
      extra={
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Select
            mode="multiple"
            showSearch
            optionFilterProp="label"
            value={filterData?.marketplace_id}
            placeholder="Marketplace"
            style={{ width: 200 }}
            options={[
              {
                label: "Amazon",
                value: "ATVPDKIKX0DER",
              },
            ]}
            onChange={(e) =>
              setFilterData({ ...filterData, marketplace_id: e })
            }
          ></Select>

          <Select
            value={filterData?.order_status}
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Order Status"
            style={{ width: 160 }}
            options={[
              { label: "Shipped", value: "Shipped" },
              { label: "Cancelled", value: "Cancelled" },
              { label: "Pending", value: "Pending" },
            ]}
            onChange={(e) => setFilterData({ ...filterData, order_status: e })}
          ></Select>
        </div>
      }
    >
      <Table
        dataSource={data}
        columns={columns}
        pagination={PaginationConfig({
          perPage,
          page,
          totalPage,
          onChange: (e, f) => {
            setPerPage(f);
            setPage(e);
            getAllOrderList({
              page: e,
              "per-page": f,
              start_date: filterData?.start_date,
              end_date: filterData?.end_date,
              marketplace_id: filterData?.marketplace_id,
              seller_type: filterData?.seller_type,
              order_status: filterData?.order_status,
            });
          },
        })}
        bordered
        scroll={{ x: "max-content" }}
        loading={loading}
      />
    </Card>
  );
};

export default OrderDetail;
