import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Wrapper } from "./style";
import {
  Col,
  Row,
  Card,
  Flex,
  Table,
  Select,
  DatePicker,
  Space,
  Input,
  Tag,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { SearchOutlined } from "@ant-design/icons";

const { Option } = Select;
const { RangePicker } = DatePicker;
const { Search } = Input;

// Handle filter change
const handleFilterChange = (value, filterType) => {};

function Orders() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  // useEffect(() => {
  //   setLoading(true);
  //   setTimeout(() => {
  //     setLoading(false);
  //   }, 1000);
  // }, []);

  const dataSource = [
    {
      key: "1",
      sku: "SKU12345",
      asin: "B00012345",
      orderId: "ORD0012345",
      itemName: "Example Item 1",
      quantity: 2,
      status: "Shipped",
      dateTime: "2024-12-20 12:34 PM",
    },
    {
      key: "2",
      sku: "SKU67890",
      asin: "B00067890",
      orderId: "ORD0067890",
      itemName: "Example Item 2",
      quantity: 1,
      status: "Pending",
      dateTime: "2024-12-19 3:45 PM",
    },
  ];

  const columns = [
    {
      title: t('orders.sku', 'SKU'),
      dataIndex: "sku",
      key: "sku",
    },
    {
      title: t('orders.asin', 'ASIN'),
      dataIndex: "asin",
      key: "asin",
    },
    {
      title: t('orders.orderId', 'Order ID'),
      dataIndex: "orderId",
      key: "orderId",
    },
    {
      title: t('orders.itemName', 'Item Name'),
      dataIndex: "itemName",
      key: "itemName",
    },
    {
      title: t('orders.quantity', 'Quantity'),
      dataIndex: "quantity",
      key: "quantity",
    },
    {
      title: t('orders.status', 'Status'),
      dataIndex: "status",
      key: "status",
      render: (status) => {
        let color = status === "Shipped" ? "green" : "volcano";
        const statusKey = status.toLowerCase();
        return <Tag color={color}>{t(`orders.${statusKey}`, status).toUpperCase()}</Tag>;
      },
    },
    {
      title: t('orders.dateTime', 'Date & Time'),
      dataIndex: "dateTime",
      key: "dateTime",
    },
  ];

  // Example marketplace options
  const marketplaces = [
    { label: "Amazon US", value: "US" },
    { label: "Amazon UK", value: "UK" },
    { label: "Amazon DE", value: "DE" },
    { label: "Amazon IN", value: "IN" },
    { label: "Amazon JP", value: "JP" },
  ];

  return (
    <Wrapper>
      <h2 style={{ fontSize: "23px", fontWeight: "700" }}>{t('orders.allOrders', 'All Orders')}</h2>

      <Row
        className="analytics-card"
        gutter={{
          xs: 8,
          sm: 16,
          md: 24,
          lg: 32,
        }}
      >
        <Col xs={24} sm={24} md={12} lg={6}>
          <Card
            style={{
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              transition: "box-shadow 0.3s ease",
              cursor: "pointer",
            }}
          >
            <div
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                }}
              >
                <div style={{ fontSize: "36px", fontWeight: "600", margin: 0 }}>
                  300
                </div>
                <div
                  style={{
                    padding: "12px",
                    borderRadius: "12px",
                    background:
                      "linear-gradient(to bottom right, #fff7ed, #ffedd5)",
                  }}
                >
                  <Icon
                    icon="solar:calendar-linear"
                    width={30}
                    style={{ color: "#F59F5F" }}
                  ></Icon>
                  {/* <Calendar size={24} style={{ color: '#f97316' }} /> */}
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <p
                  style={{
                    color: "#666",
                    margin: 0,
                    fontSize: "14px",
                  }}
                >
                  {t('orders.todaysOrders', "Today's Orders")}
                </p>
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    color: "#22c55e",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  +2.5%{" "}
                  <Icon
                    icon="solar:arrow-up-linear"
                    width={17}
                    style={{ color: "#0aa90a" }}
                  ></Icon>
                </span>
              </div>
            </div>
          </Card>

          {/* <Card>
            <Flex align="center" justify="space-between">
              <div>
                <span className="sub-title">Today's Orders</span>
                <Flex align="center">
                  <h3 className="mb-0 me-2">300</h3>
                  <span
                    style={{
                      display: "flex",
                      fontSize: "14px",
                      color: "#0aa90a",
                    }}
                  >
                    +2.5%{" "}
                    <Icon
                      icon="solar:arrow-up-linear"
                      width={17}
                      style={{ color: "#0aa90a" }}
                    ></Icon>
                  </span>
                </Flex>
              </div>
              <div className="icon" style={{ backgroundColor: "#FFF4EE" }}>
                <Icon
                  icon="solar:calendar-linear"
                  width={30}
                  style={{ color: "#F59F5F" }}
                ></Icon>
              </div>
            </Flex>
          </Card> */}
        </Col>

        <Col xs={24} sm={24} md={12} lg={6}>
          <Card
            style={{
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              transition: "box-shadow 0.3s ease",
              cursor: "pointer",
            }}
          >
            <div
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                }}
              >
                <div style={{ fontSize: "36px", fontWeight: "600", margin: 0 }}>
                  $1,42,334
                </div>
                <div
                  style={{
                    padding: "12px",
                    borderRadius: "12px",
                    background: "#E8F1F7",
                  }}
                >
                  <Icon
                    icon="solar:money-bag-outline"
                    width={30}
                    style={{ color: "#2793AF" }}
                  ></Icon>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <p style={{ color: "#666", margin: 0, fontSize: "14px" }}>
                  {t('orders.totalSales', 'Total Sales')}
                </p>
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    color: "#22c55e",
                    fontSize: "14px",
                    fontWeight: "500",
                  }}
                >
                  +2.5%{" "}
                  <Icon
                    icon="solar:arrow-up-linear"
                    width={17}
                    style={{ color: "#0aa90a" }}
                  ></Icon>
                </span>
              </div>
            </div>
          </Card>

          {/* <Card>
            <Flex align="center" justify="space-between">
              <div>
                <span className="sub-title">Total Sales</span>
                <Flex align="center">
                  <h3 className="mb-0 me-2">$1,42,334</h3>
                  <span
                    style={{
                      display: "flex",
                      fontSize: "14px",
                      color: "#0aa90a",
                    }}
                  >
                    +2.5%{" "}
                    <Icon
                      icon="solar:arrow-up-linear"
                      width={17}
                      style={{ color: "#0aa90a" }}
                    ></Icon>
                  </span>
                </Flex>
              </div>
              <div className="icon" style={{ backgroundColor: "#FBF5E5" }}>
                <Icon
                  icon="solar:money-bag-outline"
                  width={30}
                  style={{ color: "#e9ab1d" }}
                ></Icon>
              </div>
            </Flex>
          </Card> */}
        </Col>
      </Row>

      <Row className="mt-7">
        <Col span={24}>
          <Card
            title={t('orders.orderList', 'Order List')}
            extra={
              <Flex wrap gap="middle">
                <Search
                  placeholder={t('orders.searchPlaceholder', 'Search here...')}
                  allowClear
                  className="me-3"
                  size="large"
                  // onSearch={handleSearch}
                  style={{ maxWidth: 200 }}
                />
                <RangePicker className="me-3" />

                <Select
                  defaultValue=""
                  style={{ minWidth: "150px" }}
                  className="me-3 min-w-150px"
                  size="large"
                  onChange={(value) => handleFilterChange(value, "eventStatus")}
                >
                  <Option value="">{t('orders.selectStatus', 'Select Status')}</Option>
                  <Option value="Active">{t('orders.active', 'Active')}</Option>
                  <Option value="Pending">{t('orders.pending', 'Pending')}</Option>
                </Select>
                <Select
                  style={{ width: 200 }}
                  placeholder={t('orders.selectMarketplace', 'Select Marketplace')}
                  size="large"
                  onChange={(value) => handleFilterChange(value, "US")}
                >
                  {marketplaces.map((marketplace) => (
                    <Option key={marketplace.value} value={marketplace.value}>
                      {marketplace.label}
                    </Option>
                  ))}
                </Select>
              </Flex>
            }
          >
            <Table
              dataSource={dataSource}
              columns={columns}
              pagination={false}
              scroll={{ x: "max-content" }}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </Wrapper>
  );
}

export default Orders;
