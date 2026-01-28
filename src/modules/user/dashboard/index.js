import React, { useEffect, useState } from "react";
import { Wrapper } from "./style";
import {
  Card,
  Table,
  Button,
  Tag,
  Row,
  Col,
  Space,
  Select,
  Flex,
  DatePicker,
  Typography,
  Radio,
  message,
  Skeleton,
  Spin,
  Empty,
} from "antd";
import { AppstoreOutlined, BarsOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react/dist/iconify.js";
import TagIcon from "../../../components/icons/TagIcon";
import {
  ConvertParams,
  formatNumber,
  PaginationConfig,
  primaryColor,
  rangePresets,
} from "../../../config";
import Table1 from "../../../components/tables/table1";
import TrendingSales from "./lib/trend-sales-chart";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

import { MakeApiCall } from "../../../apis";
import OrderDetailDrawer from "../orders/lib/order-detail-drawer";
import SalesBreakdown from "./lib/sales-breakdown";
import { render } from "@testing-library/react";

function Dashboard({ userData }) {
  const { t } = useTranslation();
  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [radioFilterValue, setRadioFilterValue] = useState("weekly");

  const [allOrderDataLoading, setAllOrderDataLoading] = useState(false);
  const [allOrderData, setAllOrderData] = useState([]);
  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(7, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
    order_status: null,
    sort: null,
  });

  const [trendSalesChartFilterData, setTrendSalesChartFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
  });

  const [salesBreakdownChartFilterData, setSalesBreakdownChartFilterData] =
    useState({
      start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
      end_date: dayjs().format("YYYY-MM-DD"),
    });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const [cardDataLoading, setCardDataLoading] = useState(false);
  const [cardData, setCardData] = useState([]);

  const [trendSaleChartDataLoading, setTrendSalesChartDataLoading] =
    useState(false);
  const [trendSalesChartData, setTrendSalesChartData] = useState([]);

  const [salesBreakDownChartDataLoading, setSalesBreakDownChartDataLoading] =
    useState(false);
  const [salesBreakDownChartData, setSalesBreakDownChartData] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);

  useEffect(() => {
    if (userData?.source) {
      getAllOrderList({
        page: page,
        "per-page": perPage,
        start_date: filterData?.start_date,
        end_date: filterData?.end_date,
        seller_type: userData?.seller_type,
        // marketplace_id: userData?.marketplace_id,
        source: userData?.source,
        order_status: filterData?.order_status,
        sort: filterData?.sort,
      });
    }
  }, [
    filterData,
    userData?.marketplace_id,
    userData?.seller_type,
    userData?.source,
  ]);

  useEffect(() => {
    if (userData?.source) {
      getCardData({
        date_range_flag: radioFilterValue,
        seller_type: userData?.seller_type,
        marketplace_id: userData?.marketplace_id,
        source: userData?.source,
      });
    }
  }, [
    radioFilterValue,
    userData?.marketplace_id,
    userData?.seller_type,
    userData?.source,
  ]);

  useEffect(() => {
    if (userData?.source) {
      getTrendSalesChartData({
        start_date: trendSalesChartFilterData?.start_date,
        end_date: trendSalesChartFilterData?.end_date,
        seller_type: userData?.seller_type,
        // marketplace_id: userData?.marketplace_id,
        source: userData?.source,
      });
    }
  }, [
    radioFilterValue,
    userData?.marketplace_id,
    trendSalesChartFilterData,
    userData?.seller_type,
    userData?.source,
  ]);

  useEffect(() => {
    if (userData?.source) {
      getSalesBreakDownChartData({
        start_date: salesBreakdownChartFilterData?.start_date,
        end_date: salesBreakdownChartFilterData?.end_date,
        seller_type: userData?.seller_type,
        // marketplace_id: userData?.marketplace_id,
        source: userData?.source,
      });
    }
  }, [
    radioFilterValue,
    salesBreakdownChartFilterData,
    userData?.marketplace_id,
    userData?.seller_type,
    userData?.source,
  ]);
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
    setAllOrderDataLoading(true);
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
      setAllOrderData(response?.data?.records || []);
    } else {
      setAllOrderData([]);
      message.warning(response?.message);
    }
    setAllOrderDataLoading(false);
  };

  const getCardData = async (data) => {
    setCardDataLoading(true);

    const response = await MakeApiCall(
      `dashboard-card-data${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      const data = response.data;
      const modifiedData = [
        {
          titleKey: 'dashboard.cards.todaysOrders',
          titleFallback: "Today's Orders",
          value: data.current_metrics.today_orders,
          change: data.percentage_change.today_orders,
          icon: "solar:calendar-linear",
          iconColor: "#F59F5F",
          bgColor: "#FFF4EE",
        },
        {
          titleKey: 'dashboard.cards.pendingOrders',
          titleFallback: 'Pending Orders',
          value: data.current_metrics.pending_orders,
          change: data.percentage_change.pending_orders,
          icon: "solar:clock-circle-linear",
          iconColor: "#2793AF",
          bgColor: "#E8F1F7",
        },
        {
          titleKey: 'dashboard.cards.completedOrders',
          titleFallback: 'Completed Orders',
          value: data.current_metrics.completed_orders,
          change: data.percentage_change.completed_orders,
          icon: "solar:box-outline",
          iconColor: "#078C01",
          bgColor: "#E3F4E3",
        },
        {
          titleKey: 'dashboard.cards.revenue',
          titleFallback: 'Revenue',
          value: formatNumber(data.current_metrics.revenue, true),

          change: data.percentage_change.revenue,
          icon: "tag",
          iconColor: "#e9ab1d",
          bgColor: "#FBF5E5",
        },
      ];
      setCardData(modifiedData);

      setCardDataLoading(false);
    } else {
      setCardDataLoading(false);
      message.warning(response?.message);
    }
  };

  const getTrendSalesChartData = async (data) => {
    setTrendSalesChartDataLoading(true);

    const response = await MakeApiCall(
      `dashboard-trend-sales-graph${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      const data = response.data;

      setTrendSalesChartData(data);

      setTrendSalesChartDataLoading(false);
    } else {
      setTrendSalesChartDataLoading(false);
      message.warning(response?.message);
    }
  };

  const getSalesBreakDownChartData = async (data) => {
    setSalesBreakDownChartDataLoading(true);

    const response = await MakeApiCall(
      `dashboard-breakdown-sales-graph${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      const data = response.data;
      setSalesBreakDownChartData(data);
      setSalesBreakDownChartDataLoading(false);
    } else {
      setSalesBreakDownChartDataLoading(false);
      message.warning(response?.message);
    }
  };

  const handleOrderIdClick = async (orderId) => {
    setSelectedOrderId(orderId);
    setDrawerOpen(true);
  };

  const columns = [
    {
      title: t('dashboard.allOrders.columns.sku', 'SKU'),
      dataIndex: "sku",
      key: "sku",

      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: t('dashboard.allOrders.columns.marketplaceSku', 'Marketplace SKU'),
      dataIndex: "marketplaceSku",
      key: "marketplaceSku",

      render: (_, record) => (
        <>
          <Typography.Text strong>{record.marketplace}</Typography.Text> -{" "}
          <Typography.Text>{record.sku}</Typography.Text>
        </>
      ),
    },
    {
      title: t('dashboard.allOrders.columns.orderId', 'Order ID'),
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
      title: t('dashboard.allOrders.columns.source', 'Source'),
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
      sorter: true,
      width: 150,
    },
    {
      title: t('dashboard.allOrders.columns.itemName', 'Item Name'),
      dataIndex: "product_name",
      key: "product_name",
      sorter: true,
      width: 300,
    },
    {
      title: t('dashboard.allOrders.columns.quantity', 'Quantity'),
      dataIndex: "quantity",
      key: "quantity",
      sorter: true,
    },
    {
      title: t('dashboard.allOrders.columns.orderType', 'Order Type'),
      dataIndex: "order_type",
      key: "order_type",
      sorter: true,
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
      title: t('dashboard.allOrders.columns.price', 'Price'),
      dataIndex: "item_price",
      key: "item_price",
      sorter: true,
      // render: (text) => userData?.currency_sign + text,
      render: (text) => <span>{formatNumber(text, true) || "-"}</span>,
    },
    ...(filterData?.order_status === "Cancelled"
      ? [
          {
            title: t('dashboard.allOrders.columns.reason', 'Reason'),
            dataIndex: "return_customer_comments",
            key: "return_customer_comments",
            render: (text) => <span>{text || "-"}</span>,
          },
        ]
      : []),
    {
      title: t('dashboard.allOrders.columns.status', 'Status'),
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

  const handleChange = (e) => {
    setRadioFilterValue(e.target.value);
  };

  return (
    <Wrapper>
      <Row
        gutter={[
          { xs: 8, sm: 16, md: 16, lg: 16 },
          { xs: 8, sm: 16, md: 16, lg: 16 },
        ]}
      >
        {/* Filter Radio Buttons */}
        <Col xs={24} sm={24} md={24} lg={24}>
          <Space
            size="middle"
            style={{
              width: "100%",
            }}
          >
            <Radio.Group
              onChange={handleChange}
              value={radioFilterValue}
              size="large"
              style={{ width: "100%" }}
            >
              <Space style={{ width: "100%" }}>
                <Radio
                  value="weekly"
                  style={{ width: "100%", textAlign: "center" }}
                >
                  {t('dashboard.timeFilters.weekly', 'Weekly')}
                </Radio>
                <Radio
                  value="monthly"
                  style={{ width: "100%", textAlign: "center" }}
                >
                  {t('dashboard.timeFilters.monthly', 'Monthly')}
                </Radio>
                <Radio
                  value="quarterly"
                  style={{ width: "100%", textAlign: "center" }}
                >
                  {t('dashboard.timeFilters.quarterly', 'Quarterly')}
                </Radio>
                <Radio
                  value="yearly"
                  style={{ width: "100%", textAlign: "center" }}
                >
                  {t('dashboard.timeFilters.yearly', 'Yearly')}
                </Radio>
              </Space>
            </Radio.Group>
          </Space>
        </Col>

        {/* Analytics Cards */}
        {cardDataLoading
          ? Array.from({ length: 4 }).map((_, index) => (
              <Col xs={24} sm={24} md={12} lg={6} key={index}>
                <Card className="analytics-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    {/* Left Section */}
                    <Flex vertical className="mt-2">
                      <Skeleton.Input
                        active
                        size="small"
                        style={{
                          height: "20px",
                          marginBlockEnd: "8px",
                        }}
                      />
                      <Skeleton.Input
                        active
                        size="small"
                        style={{ height: "15px" }}
                      />
                    </Flex>
                    {/* Right Section (Avatar) */}
                    <Skeleton.Avatar active size={40} shape="square" />
                  </div>
                </Card>
              </Col>
            ))
          : cardData.map((data, index) => (
              <Col xs={24} sm={24} md={12} lg={6} key={index}>
                <Card className="analytics-card">
                  <Flex align="center" justify="space-between">
                    <div className="p-1">
                      <span className="sub-title">{t(data.titleKey, data.titleFallback)}</span>
                      <Flex align="center">
                        <h3 className="mb-0" style={{ marginInlineEnd: '0.5rem' }}>
                          {data.isCurrency ? formatNumber(data.value, true) : data.value}
                        </h3>
                        {data.value > 0 && (
                          <span
                            style={{
                              display: "flex",
                              fontSize: "14px",
                              color: data.change >= 0 ? "#0aa90a" : "#ff4d4f",
                            }}
                          >
                            {data.change >= 0 ? "+" : ""}
                            {data.change}%
                            <Icon
                              icon={
                                data.change >= 0
                                  ? "solar:arrow-up-linear"
                                  : "solar:arrow-down-linear"
                              }
                              width={17}
                              style={{
                                color: data.change >= 0 ? "#0aa90a" : "#ff4d4f",
                              }}
                            ></Icon>
                          </span>
                        )}
                      </Flex>
                    </div>
                    <div
                      className="icon"
                      style={{ backgroundColor: data.bgColor }}
                    >
                      {data.icon === 'tag' ? (
                        <TagIcon width={30} height={30} color={data.iconColor} />
                      ) : (
                        <Icon
                          icon={data.icon}
                          width={30}
                          style={{ color: data.iconColor }}
                        />
                      )}
                    </div>
                  </Flex>
                </Card>
              </Col>
            ))}

        {/* All Orders */}
        <Col xs={24} sm={24} md={24} lg={24}>
          <Card
            title={t('dashboard.allOrders.title', 'All Orders')}
            bordered={false}
            extra={
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  flexWrap: "wrap",
                }}
              >
                <DatePicker.RangePicker
                  style={{ width: "230px" }}
                  presets={rangePresets}
                  value={[
                    dayjs(filterData?.start_date),
                    dayjs(filterData?.end_date),
                  ]}
                  onChange={(date, dateString) => {
                    setFilterData((prev) => ({
                      ...prev,
                      start_date: date
                        ? dateString[0]
                        : dayjs().subtract(30, "day").format("YYYY-MM-DD"),
                      end_date: date
                        ? dateString[1]
                        : dayjs().format("YYYY-MM-DD"),
                    }));
                    setPage(1);
                  }}
                />

                <Select
                  value={filterData?.order_status}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  placeholder={t('dashboard.allOrders.orderStatusPlaceholder', 'Order Status')}
                  style={{ width: 160 }}
                  options={orderStatus}
                  onChange={(e) => {
                    setFilterData({ ...filterData, order_status: e });
                    setPage(1);
                  }}
                ></Select>
              </div>
            }
          >
            <Table
              dataSource={allOrderData}
              columns={columns}
              onChange={handleTableChange}
              size="small"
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
                    marketplace_id: userData?.marketplace_id,
                    source: userData?.source,
                    seller_type: userData?.seller_type,
                    order_status: filterData?.order_status,
                    sort: filterData?.sort,
                  });
                },
              })}
              bordered
              scroll={{ x: "max-content" }}
              loading={allOrderDataLoading}
            />
          </Card>
        </Col>

        {/* Trending Sales */}
        <Col xs={24} sm={24} md={24} lg={24}>
          <Card
            title={t('dashboard.trendingSales.title', 'Trending Sales')}
            style={{ marginBlockStart: 5, minHeight: "400px" }}
            extra={
              <div
                style={{ display: "flex", alignItems: "center", gap: "16px" }}
              >
                <DatePicker.RangePicker
                  style={{ width: "230px" }}
                  presets={rangePresets}
                  value={[
                    dayjs(trendSalesChartFilterData?.start_date),
                    dayjs(trendSalesChartFilterData?.end_date),
                  ]}
                  onChange={(date, dateString) => {
                    setTrendSalesChartFilterData((prev) => ({
                      ...prev,
                      start_date: date
                        ? dateString[0]
                        : dayjs().subtract(1, "year").format("YYYY-MM-DD"),
                      end_date: date
                        ? dateString[1]
                        : dayjs().format("YYYY-MM-DD"),
                    }));
                  }}
                />

                {/* <Select
                  defaultValue="all"
                  style={{ width: 150 }}
                  onChange={handleCategoryChange}
                >
                  <Option value="all">All Categories</Option>
                  <Option value="Electronics">Electronics</Option>
                  <Option value="Apparel">Apparel</Option>
                  <Option value="Home & Kitchen">Home & Kitchen</Option>
                </Select>
                <Select
                  defaultValue="all"
                  style={{ width: 150 }}
                  onChange={handleSkuChange}
                >
                  <Option value="all">All SKUs</Option>
                  <Option value="SKU123">SKU123</Option>
                  <Option value="SKU456">SKU456</Option>
                  <Option value="SKU789">SKU789</Option>
                </Select> */}
              </div>
            }
          >
            {trendSaleChartDataLoading ? (
              <Flex
                style={{ minHeight: "300px" }}
                justify="center"
                align="center"
              >
                <Spin size="large" />{" "}
              </Flex>
            ) : (
              <>
                {" "}
                {trendSalesChartData.length > 0 ? (
                  <TrendingSales
                    userData={userData}
                    data={trendSalesChartData}
                  />
                ) : (
                  <Flex
                    style={{ minHeight: "300px" }}
                    justify="center"
                    align="center"
                  >
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  </Flex>
                )}
              </>
            )}
          </Card>
        </Col>

        {/* Sales BreakDown */}
        <Col xs={24} sm={24} md={24} lg={24}>
          <Card
            title={t('dashboard.salesBreakdown.title', 'Sales Breakdown')}
            style={{ marginBlockStart: 5, minHeight: "400px" }}
            extra={
              <div
                style={{ display: "flex", alignItems: "center", gap: "16px" }}
              >
                <DatePicker.RangePicker
                  style={{ width: "230px" }}
                  presets={rangePresets}
                  value={[
                    dayjs(salesBreakdownChartFilterData?.start_date),
                    dayjs(salesBreakdownChartFilterData?.end_date),
                  ]}
                  onChange={(date, dateString) => {
                    setSalesBreakdownChartFilterData((prev) => ({
                      ...prev,
                      start_date: date
                        ? dateString[0]
                        : dayjs().subtract(1, "year").format("YYYY-MM-DD"),
                      end_date: date
                        ? dateString[1]
                        : dayjs().format("YYYY-MM-DD"),
                    }));
                  }}
                />
              </div>
            }
          >
            {salesBreakDownChartDataLoading ? (
              <Flex
                style={{ minHeight: "300px" }}
                justify="center"
                align="center"
              >
                <Spin size="large" />{" "}
              </Flex>
            ) : (
              <>
                {salesBreakDownChartData.length > 0 ? (
                  <SalesBreakdown
                    userData={userData}
                    data={salesBreakDownChartData}
                  />
                ) : (
                  <Flex
                    style={{ minHeight: "300px" }}
                    justify="center"
                    align="center"
                  >
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  </Flex>
                )}
              </>
            )}
          </Card>
        </Col>
      </Row>

      <OrderDetailDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        orderId={selectedOrderId}
        userData={userData}
      />
    </Wrapper>
  );
}

export default Dashboard;
