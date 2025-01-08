import React, { useEffect, useState } from "react";
import { Wrapper } from "./style";
import {
  Layout,
  Card,
  Table,
  Button,
  Tag,
  ConfigProvider,
  Row,
  Col,
  Space,
  Select,
  Flex,
  Badge,
  Segmented,
  Tooltip,
  Avatar,
  DatePicker,
  Typography,
  Radio,
} from "antd";
import { AppstoreOutlined, BarsOutlined } from "@ant-design/icons";
import { Icon } from "@iconify/react/dist/iconify.js";
import { primaryColor } from "../../../config";
import Table1 from "../../../components/tables/table1";
import TrendSalesChart from "./lib/trend-sales-chart";
import TrendingSales from "./lib/trend-sales-chart";
import dayjs from "dayjs";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

// Import the 'isBetween' plugin
import isBetween from "dayjs/plugin/isBetween";
import SalesBreakdownChart from "./lib/sales-breakdown";
import { render } from "@testing-library/react";

// Extend dayjs to use the 'isBetween' plugin
dayjs.extend(isBetween);

const { RangePicker } = DatePicker;
const { Option } = Select;

// Function to generate random data for each month of the year
const generateYearlyData = () => {
  const data = [];
  // const startOfYear = dayjs().startOf("year");
  const startOfYear = dayjs("2024-01-01"); // Set the start of the year to 202

  // Generate random data for each day of the year
  for (let i = 0; i < 365; i++) {
    const date = startOfYear.add(i, "day");
    data.push({
      date: date.format("YYYY-MM-DD"),
      value: Math.floor(Math.random() * 100) + 50, // Random data between 50 and 150
    });
  }
  return data;
};

function Dashboard() {
  const [region, setRegion] = useState("all");
  const [category, setCategory] = useState("all");
  const [sku, setSku] = useState("all");
  const [marketplace, setMarketplace] = useState("all");
  const [selectedRange, setSelectedRange] = useState([
    dayjs("2024-12-01"), // Start of December 2024
    dayjs("2024-12-31"), // End of December 2024
  ]);

  const [chartData, setChartData] = useState([]);
  const [yearlyData, setYearlyData] = useState([]);
  const [value, setValue] = useState("weekly");

  const handleCategoryChange = (value) => setCategory(value);
  const handleSkuChange = (value) => setSku(value);
  const handleMarketplaceChange = (value) => setMarketplace(value);

  const handleChange = (e) => {
    setValue(e.target.value);
  };

  // Checkbox change handler
  const handleCheckboxChange = (e, key) => {
    if (e.target.checked) {
      console.log(`Row with key ${key} selected`);
    } else {
      console.log(`Row with key ${key} deselected`);
    }
  };

  const columns = [
    {
      title: "",
      dataIndex: "orderId",
      render: (text) => <a>{text}</a>,
    },
    {
      title: "",
      dataIndex: "customer",
    },
    {
      title: "",
      dataIndex: "items",
    },
    {
      title: "",
      dataIndex: "vat",
    },
    {
      title: "",
      dataIndex: "total",
    },
    {
      title: "",
      dataIndex: "status",
      render: (status) => {
        if (status === "Delivered") return <Tag color="green">Delivered</Tag>;
        if (status === "Cancelled") return <Tag color="red">Cancelled</Tag>;
        return <Tag color="blue">{status}</Tag>;
      },
    },
    {
      title: "",
      render: (_, record) => (
        <Space>
          {record.status === "Pending" && (
            <>
              <Button type="primary">Accept</Button>
              <Button type="default" danger>
                Reject
              </Button>
            </>
          )}
          {record.status === "Accepted" && (
            <Button type="default">Update Status</Button>
          )}
        </Space>
      ),
    },
  ];

  const data = [
    {
      key: "1",
      orderId: "235621",
      customer: "Criss Jordan",
      items: "1 X Pepsi, 1 X Fajita Pizza",
      vat: "$5.25",
      total: "$85.00",
      status: "Pending",
    },
    {
      key: "2",
      orderId: "235622",
      customer: "Criss Jordan",
      items: "1 X Pepsi, 1 X Fajita Pizza",
      vat: "$5.25",
      total: "$85.00",
      status: "Accepted",
    },
    {
      key: "3",
      orderId: "235623",
      customer: "Criss Jordan",
      items: "1 X Pepsi, 1 X Fajita Pizza",
      vat: "$5.25",
      total: "$85.00",
      status: "Delivered",
    },
    {
      key: "4",
      orderId: "235624",
      customer: "Criss Jordan",
      items: "1 X Pepsi, 1 X Fajita Pizza",
      vat: "$5.25",
      total: "$85.00",
      status: "Cancelled",
    },
  ];

  const orderColumn = [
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

      sorter: (a, b) => a.orderId.localeCompare(b.orderId),
    },
    {
      title: "Marketplace",
      dataIndex: "marketplaceCountry", // Data index for the new column
      key: "marketplaceCountry", // Unique key for the new column
      render: (marketplaceCountry, record) => (
        <div style={{ display: "flex", alignItems: "center" }}>
          <img
            src={getCountryFlag(marketplaceCountry)}
            alt={marketplaceCountry}
            style={{ width: 20, height: 20, marginRight: 15, marginTop: 1 }}
          />
          <div>
            <Typography.Text strong style={{ fontSize: 13 }}>
              {marketplaceCountry}
            </Typography.Text>
          </div>
        </div>
      ),
      sorter: (a, b) =>
        a.marketplaceCountry.localeCompare(b.marketplaceCountry),
      width: 190,
    },
    {
      title: "Source",
      dataIndex: "source",
      key: "source",
      align: "center",
      render: (source) => (
        <Typography.Text style={{ color: primaryColor, fontWeight: 500 }}>
          {source}
        </Typography.Text>
      ),
      sorter: (a, b) => a.source.localeCompare(b.source),
    },
    {
      title: "Quantity",
      dataIndex: "quantity",
      key: "quantity",
      align: "center",
      sorter: (a, b) => a.quantity - b.quantity,
    },
    {
      title: "Total",
      dataIndex: "total",
      key: "total",
      align: "right",
      render: (text) => <b style={{ color: "green" }}>{text}</b>,
      sorter: (a, b) =>
        parseFloat(a.total.slice(1)) - parseFloat(b.total.slice(1)),
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      align: "center",
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      align: "center",
      render: (status) => {
        const color =
          status === "Delivered"
            ? "green"
            : status === "Pending"
            ? "orange"
            : "blue";
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
      filters: [
        { text: "Delivered", value: "Delivered" },
        { text: "Pending", value: "Pending" },
        { text: "Shipped", value: "Shipped" },
      ],
      onFilter: (value, record) => record.status.includes(value),
    },
    {
      title: "Sku",
      dataIndex: "sku",
      key: "sku",
      align: "center",
    },
    {
      title: "Asin",
      dataIndex: "asin",
      key: "asin",
      align: "center",
    },
  ];

  // Helper function to get the country flag URL
  function getCountryFlag(country) {
    const flags = {
      USA: "https://upload.wikimedia.org/wikipedia/commons/a/a4/Flag_of_the_United_States.svg", // USA flag
      Germany:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Flag_of_Germany.svg/2560px-Flag_of_Germany.svg.png", // Germany flag
      Canada:
        "https://upload.wikimedia.org/wikipedia/commons/c/cf/Flag_of_Canada.svg", // Canada flag
    };
    return flags[country] || ""; // Default to empty if flag not found
  }

  const orderData = [
    {
      key: "1",
      orderId: "ORD001",
      quantity: 2,
      total: "$200",
      date: "2024-12-20",
      status: "Delivered",
      sku: "SKU12345",
      asin: "ASIN67890",
      marketplaceCountry: "USA", // Marketplace country
      source: "Vendor", // Source of the order
    },
    {
      key: "2",
      orderId: "ORD002",
      quantity: 5,
      total: "$500",
      date: "2024-12-21",
      status: "Pending",
      sku: "SKU12346",
      asin: "ASIN67891",
      marketplaceCountry: "Germany", // Marketplace country
      source: "Seller", // Source of the order
    },
    {
      key: "3",
      orderId: "ORD003",
      quantity: 1,
      total: "$100",
      date: "2024-12-22",
      status: "Shipped",
      sku: "SKU12347",
      asin: "ASIN67892",
      marketplaceCountry: "Canada", // Marketplace country
      source: "Shopify", // Source of the order
    },
  ];

  const handleRegionChange = (value) => {
    setRegion(value);
  };

  const dataTs = [
    {
      key: "1",
      image: `https://picsum.photos/40?random=${Math.floor(
        Math.random() * 1000
      )}`,
      productName: "Product A",
      category: "Electronics",
      region: "North America",
      sales: 1200,
    },
    {
      key: "2",
      image: `https://picsum.photos/40?random=${Math.floor(
        Math.random() * 1000
      )}`,
      productName: "Product B",
      category: "Apparel",
      region: "Europe",
      sales: 850,
    },
    {
      key: "3",
      image: `https://picsum.photos/40?random=${Math.floor(
        Math.random() * 1000
      )}`,
      productName: "Product C",
      category: "Electronics",
      region: "Asia",
      sales: 650,
    },
    {
      key: "4",
      image: `https://picsum.photos/40?random=${Math.floor(
        Math.random() * 1000
      )}`,
      productName: "Product D",
      category: "Apparel",
      region: "North America",
      sales: 1020,
    },
    {
      key: "5",
      image: `https://picsum.photos/40?random=${Math.floor(
        Math.random() * 1000
      )}`,
      productName: "Product E",
      category: "Home & Kitchen",
      region: "Europe",
      sales: 940,
    },
  ];

  const filteredDataTs = dataTs.filter(
    (item) =>
      (category === "all" || item.category === category) &&
      (region === "all" || item.region === region)
  );

  const columnsTrendSales = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (src) => <Avatar src={src} shape="square" />,
    },
    {
      title: "Product Name",
      dataIndex: "productName",
      key: "productName",
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
    },
    {
      title: "Region",
      dataIndex: "region",
      key: "region",
    },
    {
      title: "Sales",
      dataIndex: "sales",
      key: "sales",
    },
  ];

  const handleDateRangeChange = (dates) => {
    if (dates) {
      const startDate = dates[0];
      const endDate = dates[1];
      setSelectedRange([startDate, endDate]);

      // Filter data based on the selected date range
      const filteredData = yearlyData.filter((data) => {
        const dataDate = dayjs(data.date);
        return dataDate.isBetween(startDate, endDate, null, "[]");
      });
      setChartData(filteredData);
    }
  };

  // Set default data for the year when the component mounts
  useEffect(() => {
    const data = generateYearlyData();

    setYearlyData(data);
    setChartData(
      data.filter((data) => {
        const dataDate = dayjs(data.date);
        return dataDate.isBetween(
          dayjs("2024-12-01"), // Start of December 2024
          dayjs("2024-12-31"), // End of December 2024
          null,
          "[]"
        );
      })
    );
  }, []);

  const getChartOptions = () => {
    return {
      title: {
        text: "Trend Sales",
      },
      xAxis: {
        categories: chartData.map((data) => data.date),
        title: {
          text: "Date",
        },
      },
      yAxis: {
        title: {
          text: "Value",
        },
      },
      series: [
        {
          name: "Sales Data",
          data: chartData.map((data) => data.value),
        },
      ],
      chart: {
        type: "line",
      },
    };
  };

  const rangePresets = [
    {
      label: "Last Week",
      value: [dayjs().subtract(1, "week"), dayjs()],
    },
    {
      label: "Last Month",
      value: [dayjs().subtract(1, "month"), dayjs()],
    },
    {
      label: "Last Quarter",
      value: [dayjs().subtract(3, "month"), dayjs()],
    },
    {
      label: "Last Year",
      value: [dayjs().subtract(1, "year"), dayjs()],
    },
  ];

  return (
    <Wrapper>
      {/* <h2 style={{ fontSize: "23px", fontWeight: "700" }}>Dashboard</h2> */}

      <Col xs={24} sm={24} md={6} lg={6}>
        <Space
          size="middle"
          style={{
            width: "100%",
            marginBottom: "15px",
          }}
        >
          <Radio.Group
            onChange={handleChange}
            value={value}
            size="large"
            style={{ width: "100%" }}
          >
            <Space style={{ width: "100%" }}>
              <Radio
                value="weekly"
                style={{ width: "100%", textAlign: "center" }}
              >
                Weekly
              </Radio>
              <Radio
                value="monthly"
                style={{ width: "100%", textAlign: "center" }}
              >
                Monthly
              </Radio>
              <Radio
                value="quarterly"
                style={{ width: "100%", textAlign: "center" }}
              >
                Quarterly
              </Radio>
              <Radio
                value="yearly"
                style={{ width: "100%", textAlign: "center" }}
              >
                Yearly
              </Radio>
            </Space>
          </Radio.Group>
        </Space>
      </Col>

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
          <Card>
            <Flex align="center" justify="space-between">
              <div className="p-1">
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
          </Card>
        </Col>
        <Col xs={24} sm={24} md={12} lg={6}>
          <Card>
            <Flex align="center" justify="space-between">
              <div className="p-1">
                <span className="sub-title">Pending Orders</span>
                <Flex align="center">
                  <h3 className="mb-0 me-2">124</h3>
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
              <div className="icon" style={{ backgroundColor: "#E8F1F7" }}>
                <Icon
                  icon="solar:clock-circle-linear"
                  width={30}
                  style={{ color: "#2793AF" }}
                ></Icon>
              </div>
            </Flex>
          </Card>
        </Col>
        <Col xs={24} sm={24} md={12} lg={6}>
          <Card>
            <Flex align="center" justify="space-between">
              <div className="p-1">
                <span className="sub-title">Completed Orders</span>
                <Flex align="center">
                  <h3 className="mb-0 me-2">3425</h3>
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
              <div className="icon" style={{ backgroundColor: "#E3F4E3" }}>
                <Icon
                  icon="solar:box-outline"
                  width={30}
                  style={{ color: "#078C01" }}
                ></Icon>
              </div>
            </Flex>
          </Card>
        </Col>
        <Col xs={24} sm={24} md={12} lg={6}>
          <Card>
            <Flex align="center" justify="space-between">
              <div className="p-1">
                <span className="sub-title">Revenue</span>
                <Flex align="center">
                  <h3 className="mb-0 me-2">14,2334</h3>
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
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={24} md={24} lg={24}>
          <Card
            title={
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <div>
                  <h2
                    className="mb-0"
                    style={{ fontSize: "18px", fontWeight: "700" }}
                  >
                    All Orders
                  </h2>
                </div>

                {/* <div>
              <div>
                <Select
                  defaultValue="all"
                  style={{ width: 150, marginRight: "10px" }}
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
                  onChange={handleRegionChange}
                >
                  <Option value="all">All Regions</Option>
                  <Option value="North America">North America</Option>
                  <Option value="Europe">Europe</Option>
                  <Option value="Asia">Asia</Option>
                </Select>
              </div>
            </div> */}
              </div>
            }
            style={{ marginTop: 20 }}
          >
            <Table1
              columns={orderColumn}
              dataSource={orderData}
              rowKey="key"
              pagination={true}
              style={{ marginTop: 20 }}
              scroll={{ x: "max-content" }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={24} md={24} lg={24}>
          <Card
            title={"Trending Sales"}
            style={{ marginTop: 5 }}
            extra={
              <div
                style={{ display: "flex", alignItems: "center", gap: "16px" }}
              >
                <RangePicker
                  value={selectedRange}
                  onChange={handleDateRangeChange}
                  format="YYYY-MM-DD"
                  presets={rangePresets}
                />

                <Select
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
                </Select>
                <Select
                  defaultValue="all"
                  style={{ width: 150 }}
                  onChange={handleMarketplaceChange}
                >
                  <Option value="all">All Marketplaces</Option>
                  <Option value="USA">USA</Option>
                  <Option value="Germany">Germany</Option>
                  <Option value="Canada">Canada</Option>
                </Select>
              </div>
            }
          >
            {/* <Table
              dataSource={filteredDataTs}
              columns={columnsTrendSales}
              // pagination={{ pageSize: 5 }}
            /> */}
            {/* Date Range Picker */}

            {/* Chart Component */}
            <HighchartsReact
              highcharts={Highcharts}
              options={getChartOptions()}
            />

            {/* <TrendingSales /> */}
          </Card>
        </Col>
        <Col xs={24} sm={24} md={24} lg={24}>
          <Card
            title={"Sales Breakdown"}
            style={{ marginTop: 5 }}
            // extra={
            //   <div
            //     style={{ display: "flex", alignItems: "center", gap: "16px" }}
            //   >
            //     <RangePicker
            //       value={selectedRange}
            //       onChange={handleDateRangeChange}
            //       format="YYYY-MM-DD"
            //       presets={rangePresets}
            //     />

            //     <Select
            //       defaultValue="all"
            //       style={{ width: 150 }}
            //       onChange={handleCategoryChange}
            //     >
            //       <Option value="all">All Categories</Option>
            //       <Option value="Electronics">Electronics</Option>
            //       <Option value="Apparel">Apparel</Option>
            //       <Option value="Home & Kitchen">Home & Kitchen</Option>
            //     </Select>
            //     <Select
            //       defaultValue="all"
            //       style={{ width: 150 }}
            //       onChange={handleSkuChange}
            //     >
            //       <Option value="all">All SKUs</Option>
            //       <Option value="SKU123">SKU123</Option>
            //       <Option value="SKU456">SKU456</Option>
            //       <Option value="SKU789">SKU789</Option>
            //     </Select>
            //     <Select
            //       defaultValue="all"
            //       style={{ width: 150 }}
            //       onChange={handleMarketplaceChange}
            //     >
            //       <Option value="all">All Marketplaces</Option>
            //       <Option value="USA">USA</Option>
            //       <Option value="Germany">Germany</Option>
            //       <Option value="Canada">Canada</Option>
            //     </Select>
            //   </div>
            // }
          >
            <SalesBreakdownChart />
          </Card>
        </Col>
      </Row>
    </Wrapper>
  );
}

export default Dashboard;
