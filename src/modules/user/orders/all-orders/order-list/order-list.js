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
  Flex,
  Input,
  Tooltip,
} from "antd";
import { EyeOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { ActionButton } from "../style";
import { render } from "@testing-library/react";

import dayjs from "dayjs";
import { MakeApiCall } from "../../../../../apis";
import {
  ConvertParams,
  formatNumber,
  generateDynamicColumnsWithWidth,
  PaginationConfig,
  primaryColor,
  rangePresets,
} from "../../../../../config";
import OrderDetailDrawer from "../../lib/order-detail-drawer";
import DebouncedSearch from "../../../../../components/debounced-search";

const { RangePicker } = DatePicker;
const { Option } = Select;

const FilterContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 0;

  @media (max-width: 701px) {
    padding-bottom: 16px;
  }
`;

const OrderDetail = ({ setSkuSelectedPage, userData }) => {
  const { t } = useTranslation();
  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
    order_status: null,
    sort: null,
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const [search, setSearch] = useState("");

  const [orderStatus, setOrderStatus] = useState([]);

  useEffect(() => {
    getAllOrderList({
      page: page,
      "per-page": perPage,
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      source: userData?.source,
      seller_type: userData?.seller_type,
      order_status: filterData?.order_status,
      sort: filterData?.sort,
      search_data: search,
    });
  }, [filterData, userData?.seller_type, userData?.source, search]);

  useEffect(() => {
    getOrderStatus({
      source: userData?.source,
    });
  }, [userData?.source]);

  const getOrderStatus = async (data) => {
    const response = await MakeApiCall(
      `list-order-status`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      console.log("response", response);
      setOrderStatus(
        response?.data?.map((item) => ({
          label: item,
          value: item,
        }))
      );
    } else {
      setOrderStatus([]);
      message.warning(response?.message);
    }
  };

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
    setSelectedOrderId(orderId);
    setDrawerOpen(true);
  };

  const handleOrderAction = async (orderId, isApproved) => {
    setLoading(true);

    const data = {
      is_order_approved: isApproved ? 1 : 2,
    };
    
    const response = await MakeApiCall(
      `update-order/${orderId}`,
      "put",
      data,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      message.success(
        isApproved
          ? t('newOrders.orderApprovedSuccess', 'Order approved successfully!')
          : t('newOrders.orderDeclinedSuccess', 'Order declined successfully!')
      );
      getAllOrderList({
        page: page,
        "per-page": perPage,
        start_date: filterData?.start_date,
        end_date: filterData?.end_date,
        source: userData?.source,
        seller_type: userData?.seller_type,
        order_status: filterData?.order_status,
        sort: filterData?.sort,
        search_data: search,
      });
    } else {
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const columns = [
    {
      title: t('allOrders.sku', 'SKU'),
      dataIndex: "sku",
      key: "sku",
      // sorter: true,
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
      width: 150,
    },
    {
      title: t('allOrders.marketplaceSku', 'Marketplace SKU'),
      dataIndex: "marketplaceSku",
      key: "marketplaceSku",
      // sorter: true,
      render: (_, record) => (
        <>
          <Typography.Text strong>{record.marketplace}</Typography.Text> -{" "}
          <Typography.Text>{record.sku}</Typography.Text>
        </>
      ),
    },
    {
      title: t('allOrders.orderId', 'Order ID'),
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
      title: t('shipping.source', 'Source'),
      dataIndex: "source",
      key: "source",
      render: (text, record) => (
        <span>
          {text === "amazon" ? (
            <img
              src="/assets/amz.png"
              alt="Amazon"
              title="Amazon"
              style={{ height: "20px", marginInlineStart: "15px" }}
            />
          ) : text === "salla" ? (
            <img
              src="/assets/salla-logo.png"
              alt="Salla"
              title="salla"
              style={{ height: "20px", marginInlineStart: "15px" }}
            />
          ) : text === "zid" ? (
            <img
              src="/assets/zid-logo.png"
              alt="Zid"
              title="Zid"
              style={{ height: "20px", marginInlineStart: "15px" }}
            />
          ) : (
            "-"
          )}
          {record.seller_id && (
            <span style={{ marginInlineStart: "8px", fontSize: "12px", color: "#666" }}>
              ({record.seller_id})
            </span>
          )}
        </span>
      ),
      // sorter: true,
      width: 150,
    },
    {
      title: t('allOrders.itemName', 'Item Name'),
      dataIndex: "product_name",
      key: "product_name",
      sorter: true,
      width: 300,
    },
    {
      title: t('allOrders.quantity', 'Quantity'),
      dataIndex: "quantity",
      key: "quantity",
      sorter: true,
    },
    {
      title: t('allOrders.orderType', 'Order Type'),
      dataIndex: "order_type",
      key: "order_type",
      render: (text, record) => (
        <span>
          {record?.fulfillment_channel === "Amazon"
            ? "FBA"
            : record?.fulfillment_channel === "Merchant"
            ? "FBM"
            : record?.fulfillment_channel || "-"}
        </span>
      ),
    },
    {
      title: t('allOrders.price', 'Price'),
      dataIndex: "item_price",
      key: "item_price",
      sorter: true,
      render: (text) => <span>{formatNumber(text, true) || "-"}</span>,
    },
    ...(filterData?.order_status === "Cancelled"
      ? [
          {
            title: t('orderList.reason', 'Reason'),
            dataIndex: "return_customer_comments",
            key: "return_customer_comments",
            render: (text) => <span>{text || "-"}</span>,
          },
        ]
      : []),
    {
      title: t('allOrders.status', 'Status'),
      dataIndex: "order_status",
      key: "order_status",
      // sorter: true,
      render: (text) => {
        // Format status to human-readable form
        const formatStatus = (status) => {
          if (!status) return "-";
          // Convert snake_case to Title Case
          return status
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
        };

        const colorMap = {
          canceled: "red",
          delivering: "blue",
          in_progress: "processing",
          payment_pending: "warning",
          under_review: "orange",
          // Legacy statuses
          Shipped: "green",
          Cancelled: "red",
          Pending: "warning",
        };
        
        const formattedStatus = formatStatus(text);
        return <Tag color={colorMap[text?.toLowerCase()] || "default"}>{formattedStatus}</Tag>;
      },
    },
    {
      title: t('shipping.action', 'Action'),
      key: "action",
      render: (_, record) => (
        <>
          <Tooltip title={t('newOrders.clickToApprove', 'Click to Approve Order')}>
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => handleOrderAction(record.id, true)}
              style={{ marginInlineEnd: 8 }}
            >
              {/* Approve */}
            </Button>
          </Tooltip>
          <Tooltip title={t('newOrders.clickToDecline', 'Click to Decline Order')}>
            <Button
              type="danger"
              icon={<CloseCircleOutlined />}
              onClick={() => handleOrderAction(record.id, false)}
            >
              {/* Decline */}
            </Button>
          </Tooltip>
        </>
      ),
      width: 150,
    },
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
      title={t('orderList.title', 'All Orders')}
      bordered={false}
      extra={
        <FilterContainer>
          <DebouncedSearch
            onDebouncedChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
            placeholder={t('orderList.enterSearchTerm', 'Enter search term')}
            style={{ width: 200 }}
          />

          <Select
            value={filterData?.order_status}
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={t('orderList.orderStatus', 'Order Status')}
            style={{ width: 160 }}
            options={orderStatus}
            onChange={(e) => {
              setFilterData({ ...filterData, order_status: e });
              setPage(1);
            }}
          ></Select>

          <DatePicker.RangePicker
            style={{ width: "230px" }}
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
              setPage(1);
            }}
          />
        </FilterContainer>
      }
    >
      <Table
        dataSource={data}
        columns={data && generateDynamicColumnsWithWidth(columns, data)}
        // columns={columns}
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
              // marketplace_id: userData?.marketplace_id,
              source: userData?.source,
              seller_type: userData?.seller_type,
              order_status: filterData?.order_status,
              sort: filterData?.sort,
            });
          },
        })}
        bordered
        sticky={true}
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
