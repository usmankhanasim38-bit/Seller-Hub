import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  Table,
  Typography,
  Statistic,
  Space,
  message,
  Empty,
  DatePicker,
  Flex,
  Spin,
} from "antd";
import { ArrowUpOutlined, ArrowDownOutlined } from "@ant-design/icons";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import styled from "styled-components";
import MetricsCard from "./lib/metrics-card";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../apis";
import { ConvertParams, rangePresets } from "../../../config";
import {
  MetricsCardSkeleton,
  MetricsSkeletonGrid,
} from "./lib/metric-card-skeleton";
import MetricsChart from "./lib/metric-chart";
import isoWeek from "dayjs/plugin/isoWeek";
import { FilterContainer } from "../sku-perfomance/style";

dayjs.extend(isoWeek);

const { Title } = Typography;

const DashboardContainer = styled.div`
  padding: 24px;
  background: #f0f2f5;
  min-height: 100vh;
`;

const StyledCard = styled(Card)`
  height: 100%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }

  .ant-card-body {
    padding: 20px;
  }

  .ant-statistic-title {
    color: #8c8c8c;
    font-size: 14px;
    margin-bottom: 12px;
    font-weight: 500;
  }

  .ant-statistic-content {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
      "Helvetica Neue", Arial;
  }

  .ant-statistic-content-value {
    font-size: 24px;
    font-weight: 600;
  }

  .secondary-statistic {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #f0f0f0;
  }
`;

const ChartCard = styled(Card)`
  border-radius: 6px;
  overflow: hidden;
  height: 100%;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease-in-out;
  .ant-card-body {
    padding: 5px;
  }

  &:hover {
    transform: translateY(-2px);
  }
`;
const SummaryTable = styled(Card)`
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

  .ant-card-body {
    padding: 20px;
  }

  .ant-table-thead > tr > th {
    background: #fafafa;
    font-weight: 600;
  }
`;

// Chart configuration
const chartOptions = {
  chart: {
    height: 300, // Reduced chart height
    style: {
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial',
    },
  },
  title: {
    text: "Metrics Trend",
    style: {
      fontSize: "11px", // Reduced title font size
      fontWeight: "500",
    },
  },
  xAxis: {
    categories: ["Aug 24", "Aug 25", "Aug 26", "Aug 27", "Aug 28", "Aug 29"],
    labels: {
      style: {
        color: "#8c8c8c",
        fontSize: "10px", // Reduced x-axis label font size
      },
    },
  },
  yAxis: {
    title: {
      text: "Value",
      style: {
        color: "#8c8c8c",
        fontSize: "10px", // Reduced y-axis title font size
      },
    },
    gridLineColor: "#f0f0f0",
    labels: {
      style: {
        fontSize: "10px", // Reduced y-axis label font size
      },
    },
  },
  series: [
    {
      name: "Sales",
      data: [3000, 4000, 3500, 4500, 4100, 3800],
      color: "#1890ff",
      lineWidth: 2, // Reduced line width
    },
    {
      name: "Impressions",
      data: [1000, 2000, 1500, 2500, 2100, 1800],
      color: "#52c41a",
      lineWidth: 2,
    },
  ],
  credits: {
    enabled: false,
  },
  legend: {
    enabled: false,
  },
  plotOptions: {
    series: {
      marker: {
        enabled: true,
        radius: 3, // Reduced marker radius
        symbol: "circle",
      },
    },
  },
  tooltip: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderColor: "#f0f0f0",
    borderRadius: 4,
    shadow: true,
    style: {
      fontSize: "10px", // Reduced tooltip font size
    },
  },
};

const KPIOverView = ({ userData }) => {
  const [filterData, setFilterData] = useState({
    start_date: dayjs().format("YYYY-MM-DD"),
    end_date: dayjs().endOf("week").format("YYYY-MM-DD"),
    order_status: null,
    sort: null,
    category_id: null,
  });
  const [cardDataLoading, setCardDataLoading] = useState(false);
  const [graphDataLoading, setGraphDataLoading] = useState(false);
  const [cardData, setCardData] = useState([]);
  const [graphData, setGraphData] = useState([]);

  useEffect(() => {
    getCardData({
      start_date: filterData?.start_date,
      end_date: filterData?.end_date,
      source: userData?.source,
      seller_type: userData?.seller_type,
      sort: filterData?.sort,
      category_id: filterData?.category_id,
    });
  }, [filterData, userData?.source, userData?.seller_type]);

  const getCardData = async (data) => {
    const payload = {
      ...data,
      start_date: dayjs(data?.start_date).startOf("week").format("YYYY-MM-DD"),
      end_date: dayjs(data?.end_date).format("YYYY-MM-DD"),
    };
    setCardDataLoading(true);
    setGraphDataLoading(true);
    const response = await MakeApiCall(
      `kpi-card-data${ConvertParams(payload)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      console.log(response, "response");
      const data = transformApiToCardData(response);
      setGraphData(data[0]?.graph);

      setCardData(data || []);
    } else {
      setCardData([]);
      message.warning(response?.message);
    }
    setCardDataLoading(false);
    setGraphDataLoading(false);
  };

  function transformApiToCardData(apiResponse) {
    const metricKeys = Object.keys(apiResponse.data).filter(
      (key) =>
        typeof apiResponse.data[key] === "object" &&
        !Array.isArray(apiResponse.data[key]) &&
        key !== "request_type"
    );

    return metricKeys.map((key) => {
      const metric = apiResponse.data[key];
      const title = key
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

      return {
        title,
        value: metric.current,
        weekAvg: metric.previous,
        range: `${metric.previous} - ${metric.current}`,
        change: metric.percentage_change,
        status:
          metric.trend_data?.trend.charAt(0).toUpperCase() +
          metric.trend_data?.trend.slice(1),
        difference: metric.difference,
        graph: metric.graph,
        miniChartData:
          metric.graph?.map((point) =>
            typeof point.date === "string" ? parseFloat(point.date) : point.date
          ) || [],
      };
    });
  }

  // Updated cardData
  const cardData1 = [
    {
      title: "Sales",
      value: 80891,
      weekAvg: 75000,
      range: "$70,000 - $90,000",
      change: -4.5,
      status: "Falling",
      miniChartData: [65, 63, 60, 58, 55, 53, 50],
    },
    {
      title: "Gross Profit",
      value: 50897,
      weekAvg: 52000,
      range: "$50,000 - $55,000",
      change: -3.2,
      status: "Falling",
      miniChartData: [53, 54, 52, 51, 50, 49, 47],
    },
    {
      title: "GP Margin",
      value: 20,
      weekAvg: 22,
      range: "18% - 24%",
      change: 0,
      status: "Neutral",
      miniChartData: [20, 20, 20, 20, 20, 20, 20],
    },
    {
      title: "Expense Ratio",
      value: 25,
      weekAvg: 23,
      range: "20% - 28%",
      change: 2.1,
      status: "Rising",
      miniChartData: [22, 23, 24, 25, 25, 26, 27],
    },
    {
      title: "Net Profit",
      value: 4665,
      weekAvg: 5000,
      range: "$4,000 - $6,000",
      change: -5.3,
      status: "Falling",
      miniChartData: [5, 4.9, 4.8, 4.7, 4.6, 4.5, 4.4],
    },
    {
      title: "Net Margin",
      value: 10.22,
      weekAvg: 11,
      range: "9% - 13%",
      change: -1.8,
      status: "Falling",
      miniChartData: [11, 10.8, 10.5, 10.2, 10, 9.8, 9.5],
    },
    {
      title: "Refund Ratio",
      value: 4.2,
      weekAvg: 4,
      range: "3% - 5%",
      change: 0.5,
      status: "Rising",
      miniChartData: [3.8, 3.9, 4, 4.1, 4.2, 4.3, 4.5],
    },
    {
      title: "Returns",
      value: 350,
      weekAvg: 300,
      range: "250 - 400",
      change: 12,
      status: "Rising",
      miniChartData: [280, 290, 300, 310, 320, 330, 350],
    },
  ];

  const columns = [
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
      rowScope: "row",
      width: 400,
    },
    {
      title: "Aug 24 Actual",
      dataIndex: "actual",
      key: "actual",
      align: "right",
    },
    {
      title: "Aug 24 Projected",
      dataIndex: "projected",
      key: "projected",
      align: "right",
    },
    {
      title: "Variance",
      dataIndex: "variance",
      key: "variance",
      align: "right",
      render: (text) => (
        <span
          style={{
            color: text.startsWith("-") ? "#cf1322" : "#3f8600",
            fontWeight: 500,
          }}
        >
          {text}
        </span>
      ),
    },
  ];

  const tableData = [
    {
      key: "1",
      category: "Product Sales",
      actual: "$100,354",
      projected: "$148,542",
      variance: "-$48,188",
    },
    {
      key: "2",
      category: "Shipping",
      actual: "$540",
      projected: "$846",
      variance: "-$306",
    },
    {
      key: "3",
      category: "Reimbursements",
      actual: "$4,837",
      projected: "$7,140",
      variance: "-$2,303",
    },
    {
      key: "4",
      category: "Promotions",
      actual: "-$392",
      projected: "-$544",
      variance: "$152",
    },
  ];

  const handleGraphChange = (data) => {
    setGraphDataLoading(true);
    setTimeout(() => {
      setGraphDataLoading(false);
    }, 1000);
    setGraphData(data);
  };

  return (
    <>
      <Space direction="vertical" size="large">
        <FilterContainer>
          <Space size={16}>
            <DatePicker
              value={dayjs(filterData.start_date)}
              onChange={(date, dateString) => {
                if (date) {
                  const startOfWeek = date.format("YYYY-MM-DD");
                  const endOfWeek = date.endOf("week").format("YYYY-MM-DD");

                  console.log(`Selected week: ${startOfWeek} to ${endOfWeek}`);

                  setFilterData({
                    ...filterData,
                    start_date: startOfWeek,
                    end_date: endOfWeek,
                  });
                }
              }}
              picker="week"
              format="YYYY-MM-DD"
              size="large"
            />
          </Space>
        </FilterContainer>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={16} lg={12}>
            <Row gutter={[16, 16]}>
              {cardDataLoading ? (
                Array.from({ length: 9 }).map((_, index) => (
                  <Col xs={24} sm={12} md={8} key={index}>
                    <MetricsCardSkeleton key={index} />
                  </Col>
                ))
              ) : cardData.length > 0 ? (
                cardData
                  .filter(
                    (metric) =>
                      metric.title !== "View" && metric.title !== "Add To Cart"
                  )
                  .map((metric, index) => (
                    <Col xs={24} sm={12} md={8} key={index}>
                      <MetricsCard
                        key={index}
                        {...metric}
                        currency={userData?.currency_sign}
                        handleGraphChange={handleGraphChange}
                      />
                    </Col>
                  ))
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
              )}

              {/* {cardData1.map((card, index) => (
                <Col xs={24} sm={12} md={8} key={index}>
                  <MetricsCard {...card} />
                </Col>
              ))} */}
            </Row>
          </Col>
          <Col xs={24} md={8} lg={12}>
            <ChartCard>
              {graphDataLoading ? (
                <Flex
                  style={{ minHeight: "350px" }}
                  justify="center"
                  align="center"
                >
                  <Spin size="large" />{" "}
                </Flex>
              ) : (
                <>
                  {" "}
                  {graphData.length > 0 ? (
                    <MetricsChart data={graphData} />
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
              {/* {graphData && <MetricsChart data={graphData} />} */}
            </ChartCard>
          </Col>
        </Row>
      </Space>

      <Row style={{ marginTop: "24px" }}>
        <Col span={24}>
          <Card title="Financial Summary">
            <Table
              columns={columns}
              size="small"
              dataSource={tableData}
              pagination={false}
              scroll={{ x: true }}
              bordered
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default KPIOverView;
