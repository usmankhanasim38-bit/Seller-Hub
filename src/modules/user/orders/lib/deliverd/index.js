import React, { useEffect, useState } from "react";
import { Card, DatePicker, message, Table, Tag } from "antd";
import styled from "styled-components";
import { MakeApiCall } from "../../../../../apis";
import dayjs from "dayjs";
import { ConvertParams, PaginationConfig } from "../../../../../config";
import { use } from "react";
import { render } from "@testing-library/react";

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

// Component
const Delivered = ({ userData }) => {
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

  console.log("userData", userData);

  useEffect(() => {
    getDeliverdOrderList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: userData?.marketplace_id,
      seller_type: userData?.seller_type,
      // amazon_order_id: filterData?.amazon_order_id,
    });
  }, [filterData]);

  const getDeliverdOrderList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `delivered-order-list${ConvertParams(data)}`,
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

  // Table Columns
  const columns = [
    {
      title: "SKU",
      dataIndex: "sku",
      key: "sku",
    },
    {
      title: "Order ID",
      dataIndex: "amazon_order_id",
      key: "amazon_order_id",
    },
    {
      title: "Product Name",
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
    // {
    //   title: "Tax",
    //   dataIndex: "item_price",
    //   key: "item_price",
    // },

    {
      title: "Status",
      dataIndex: "order_status",
      key: "order_status",
      render: (text) => {
        let color = "default";
        if (text === "Completed") color = "green";
        else if (text === "Processing") color = "orange";
        else if (text === "Pending") color = "warning";

        return (
          <Tag color={color} className="status-tag">
            {text}
          </Tag>
        );
      },
    },
  ];

  return (
    <Card
      title="New Orders"
      bordered={false}
      style={{ marginBottom: 24 }}
      extra={
        <DatePicker.RangePicker
          style={{ width: "300px" }}
          size="large"
          value={[dayjs(filterData?.start_date), dayjs(filterData?.end_date)]}
          onChange={(date, dateString) => {
            setFilterData({
              start_date: date
                ? dateString[0]
                : dayjs().subtract(30, "day").format("YYYY-MM-DD"),
              end_date: date ? dateString[1] : dayjs().format("YYYY-MM-DD"),
            });
          }}
        />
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
            getDeliverdOrderList({
              page: e,
              "per-page": f,
              start_date: filterData?.start_date,
              end_date: filterData?.end_date,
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

export default Delivered;
