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
import { MakeApiCall } from "../../../../../apis";
import {
  ConvertParams,
  PaginationConfig,
  primaryColor,
  rangePresets,
} from "../../../../../config";
import OrderDetailDrawer from "../../lib/order-detail-drawer";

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
    sort: null,
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  useEffect(() => {
    getAllOrderList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      marketplace_id: filterData?.marketplace_id,
      seller_type: filterData?.seller_type,
      order_status: filterData?.order_status,
      sort: filterData?.sort,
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

  const handleView = (record) => {
    console.log("Viewing order:", record.orderId);
  };

  const handleEdit = (record) => {
    // console.log("Editing order:", record.orderId);
  };

  const handleDelete = (record) => {
    console.log("Deleting order:", record.orderId);
  };

  const getOrderDetails = async (data) => {
    const response = await MakeApiCall(
      `get-order-details${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status === true) {
      return response;
    } else {
      message.error(response?.message);
      return null;
    }
  };

  const handleOrderIdClick = async (orderId) => {
    // message.loading("Loading order details...");
    // const data = {
    //   amazon_order_id: orderId,
    //   marketplace_id: userData?.marketplace_id,
    //   seller_type: userData?.seller_type,
    // };
    // const response = await getOrderDetails(data);
    // message.destroy();
    // console.log(response, " return response");
    // setSelectedOrder(response);
    setSelectedOrderId(orderId);
    setDrawerOpen(true);
  };

  const columns = [
    {
      title: "SKU",
      dataIndex: "sku",
      key: "sku",
      sorter: true,
      render: (text) => (
        <Button
          type="link"
          className="ms-n4"
          onClick={() => {
            setSkuSelectedPage(true);
          }}
        >
          <Typography.Text underline>{text}</Typography.Text>
        </Button>
      ),
    },
    {
      title: "Marketplace SKU",
      dataIndex: "marketplaceSku",
      key: "marketplaceSku",
      sorter: true,
      render: (_, record) => (
        <>
          <Typography.Text strong>{record.marketplace}</Typography.Text> -{" "}
          <Typography.Text>{record.sku}</Typography.Text>
        </>
      ),
    },
    {
      title: "Order ID",
      dataIndex: "amazon_order_id",
      key: "amazon_order_id",
      sorter: true,
      render: (text) => (
        <span
          style={{ cursor: "pointer" }}
          onClick={() => handleOrderIdClick(text)}
        >
          <Typography.Text
            style={{ color: primaryColor, fontWeight: "bold" }}
            underline
          >
            {text}
          </Typography.Text>
        </span>
      ),
    },
    {
      title: "Item Name",
      dataIndex: "product_name",
      key: "product_name",
      sorter: true,
      width: 300,
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
      sorter: true,
    },
    {
      title: "Price",
      dataIndex: "item_price",
      key: "item_price",
      sorter: true,
      render: (text) => "$" + text,
    },
    ...(filterData?.order_status === "Cancelled"
      ? [
          {
            title: "Reason",
            dataIndex: "return_customer_comments",
            key: "return_customer_comments",
            render: (text) => <span>{text || "-"}</span>,
          },
        ]
      : []),
    {
      title: "Status",
      dataIndex: "order_status",
      key: "order_status",
      sorter: true,
      render: (text) => {
        const colorMap = {
          Shipped: "green",
          Cancelled: "red",
          Pending: "warning",
        };
        return <Tag color={colorMap[text]}>{text}</Tag>;
      },
    },
    // {
    //   title: "Actions",
    //   key: "actions",
    //   render: (_, record) => (
    //     <Space size="small">
    //       <ActionButton
    //         type="primary"
    //         icon={<EyeOutlined />}
    //         onClick={() => handleView(record)}
    //       />
    //       <ActionButton
    //         type="default"
    //         icon={<EditOutlined />}
    //         onClick={() => handleEdit(record)}
    //       />
    //       <ActionButton
    //         type="default"
    //         danger
    //         icon={<DeleteOutlined />}
    //         onClick={() => handleDelete(record)}
    //       />
    //     </Space>
    //   ),
    // },
  ];

  const handleTableChange = (pagination, filters, sorter) => {
    if (sorter.order) {
      const orderKey =
        sorter.order === "ascend" ? sorter.field : `-${sorter.field}`;
      setFilterData({ ...filterData, sort: orderKey });
    } else {
      setFilterData({ ...filterData, sort: null });
    }
  };

  return (
    <Card
      title="All Orders"
      bordered={false}
      extra={
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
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

          <DatePicker.RangePicker
            style={{ width: "300px" }}
            presets={rangePresets}
            value={[dayjs(filterData?.start_date), dayjs(filterData?.end_date)]}
            onChange={(date, dateString) => {
              setFilterData((prev) => ({
                ...prev,
                start_date: date
                  ? dateString[0]
                  : dayjs().subtract(30, "day").format("YYYY-MM-DD"),
                end_date: date ? dateString[1] : dayjs().format("YYYY-MM-DD"),
              }));
            }}
          />
        </div>
      }
    >
      <Table
        dataSource={data}
        columns={columns}
        onChange={handleTableChange}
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
              sort: filterData?.sort,
            });
          },
        })}
        bordered
        scroll={{ x: "max-content" }}
        loading={loading}
      />

      <OrderDetailDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        // orderData={selectedOrder}
        orderId={selectedOrderId}
        userData={userData}
      />
    </Card>
  );
};

export default OrderDetail;
