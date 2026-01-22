import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  Row,
  Col,
  Table,
  Typography,
  Space,
  message,
  Empty,
  DatePicker,
  Flex,
  Spin,
  Badge,
  Tag,
} from "antd";
import { ArrowUpOutlined, ArrowDownOutlined } from "@ant-design/icons";
import styled from "styled-components";
import MetricsCard from "./lib/metrics-card";
import dayjs from "dayjs";
import 'dayjs/locale/ar';
import { useSelector } from "react-redux";
import { MakeApiCall } from "../../../apis";
import { ConvertParams, rangePresets } from "../../../config";
import {
  MetricsCardSkeleton,
  MetricsSkeletonGrid,
} from "./lib/metric-card-skeleton";
import MetricsChart from "./lib/metric-chart";
import { useTranslation } from "react-i18next";

const { Title } = Typography;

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

const columns1 = [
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

const ChartCard = styled(Card)`
  border-radius: 6px;
  overflow: hidden;
  height: 100%;
  width: 100%;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s ease-in-out;
  .ant-card-body {
    padding: 5px;
  }

  &:hover {
    transform: translateY(-2px);
  }
`;

const rangePresetsCustom = [
  {
    label: "This Week",
    value: [dayjs().startOf("week"), dayjs().endOf("week")],
  },
  {
    label: "Last Week",
    value: [
      dayjs().subtract(1, "week").startOf("week"),
      dayjs().subtract(1, "week").endOf("week"),
    ],
  },
  {
    label: "This Month",
    value: [dayjs().startOf("month"), dayjs().endOf("month")],
  },
  {
    label: "Last Month",
    value: [
      dayjs().subtract(1, "month").startOf("month"),
      dayjs().subtract(1, "month").endOf("month"),
    ],
  },
  {
    label: "This Year",
    value: [dayjs().startOf("year"), dayjs().endOf("year")],
  },
  {
    label: "Last Year",
    value: [
      dayjs().subtract(1, "year").startOf("year"),
      dayjs().subtract(1, "year").endOf("year"),
    ],
  },
];

const KPIOverView = ({ userData }) => {
  const { t, i18n } = useTranslation();
  const language = useSelector((state) => state.language);
  
  // Configure dayjs locale based on current language
  useEffect(() => {
    dayjs.locale(language?.language || i18n.language || 'en');
  }, [language?.language, i18n.language]);
  
  const [filterData, setFilterData] = useState({
    start_date: dayjs().format("YYYY-MM-DD"),
    end_date: dayjs().endOf("week").format("YYYY-MM-DD"),
    order_status: null,
    sort: null,
    category_id: null,
  });
  const [summeryFilterData, setSummeryFilterData] = useState({
    selection_type: "this_month",
    start_date: dayjs().startOf("month").format("YYYY-MM-DD"),
    end_date: dayjs().endOf("month").format("YYYY-MM-DD"),
  });
  const [cardDataLoading, setCardDataLoading] = useState(false);
  const [graphDataLoading, setGraphDataLoading] = useState(false);
  const [cardData, setCardData] = useState([]);
  const [graphData, setGraphData] = useState([]);
  const [graphTitle, setGraphTitle] = useState(null);
  const [summaryDataLoading, setSummaryDataLoading] = useState(false);
  const [summaryData, setSummaryData] = useState({});

  const rangePresetsCustom = [
    {
      label: t('kpiOverview.dateRanges.thisWeek', 'This Week'),
      value: [dayjs().startOf("week"), dayjs().endOf("week")],
    },
    {
      label: t('kpiOverview.dateRanges.lastWeek', 'Last Week'),
      value: [
        dayjs().subtract(1, "week").startOf("week"),
        dayjs().subtract(1, "week").endOf("week"),
      ],
    },
    {
      label: t('kpiOverview.dateRanges.thisMonth', 'This Month'),
      value: [dayjs().startOf("month"), dayjs().endOf("month")],
    },
    {
      label: t('kpiOverview.dateRanges.lastMonth', 'Last Month'),
      value: [
        dayjs().subtract(1, "month").startOf("month"),
        dayjs().subtract(1, "month").endOf("month"),
      ],
    },
    {
      label: t('kpiOverview.dateRanges.thisYear', 'This Year'),
      value: [dayjs().startOf("year"), dayjs().endOf("year")],
    },
    {
      label: t('kpiOverview.dateRanges.lastYear', 'Last Year'),
      value: [
        dayjs().subtract(1, "year").startOf("year"),
        dayjs().subtract(1, "year").endOf("year"),
      ],
    },
  ];

  useEffect(() => {
    getCardData({
      start_date: dayjs(filterData?.start_date)
        .startOf("week")
        .format("YYYY-MM-DD"),
      end_date: dayjs(filterData?.start_date)
        .startOf("week")
        .format("YYYY-MM-DD"),
      source: userData?.source,
      seller_type: userData?.seller_type,
      sort: filterData?.sort,
      category_id: filterData?.category_id,
    });
  }, [filterData, userData?.source, userData?.seller_type]);

  useEffect(() => {
    getSummaryData({
      source: userData?.source,
      seller_type: userData?.seller_type,
      selection_type: summeryFilterData?.selection_type,
      start_date: summeryFilterData?.start_date,
      end_date: summeryFilterData?.end_date,
    });
  }, [summeryFilterData, userData?.source, userData?.seller_type]);

  const getCardData = async (data) => {
    const payload = {
      ...data,
      // start_date: dayjs(data?.start_date).startOf("week").format("YYYY-MM-DD"),
      // end_date: dayjs(data?.end_date).format("YYYY-MM-DD"),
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
      const data = transformApiToCardData(response);
      setGraphData(data[0]?.graph);
      setGraphTitle(data[0]?.title);

      setCardData(data || []);
    } else {
      setCardData([]);
      message.warning(response?.message);
    }
    setCardDataLoading(false);
    setGraphDataLoading(false);
  };

  const getSummaryData = async (data) => {
    setSummaryDataLoading(true);

    const response = await MakeApiCall(
      `kpi-summary-data${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      console.log(response, "response");
      const data = response?.data;

      setSummaryData(data);
    } else {
      setSummaryData([]);
      message.warning(response?.message);
    }
    setSummaryDataLoading(false);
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

  const formatMetricName = (key) => {
    const metricMap = {
      'sales': t('kpiOverview.metrics.sales', 'Sales'),
      'gross_profit': t('kpiOverview.metrics.grossProfit', 'Gross Profit'),
      'gp_margin': t('kpiOverview.metrics.gpMargin', 'GP Margin'),
      'expense_ratio': t('kpiOverview.metrics.expenseRatio', 'Expense Ratio'),
      'net_profit': t('kpiOverview.metrics.netProfit', 'Net Profit'),
      'net_margin': t('kpiOverview.metrics.netMargin', 'Net Margin'),
      'refund_ratio': t('kpiOverview.metrics.refundRatio', 'Refund Ratio'),
      'returns': t('kpiOverview.metrics.returns', 'Returns'),
      'product_sales': t('kpiOverview.metrics.productSales', 'Product Sales'),
      'shipping': t('kpiOverview.metrics.shipping', 'Shipping'),
      'reimbursements': t('kpiOverview.metrics.reimbursements', 'Reimbursements'),
      'promotions': t('kpiOverview.metrics.promotions', 'Promotions'),
      'selling_price': t('kpiOverview.metrics.sellingPrice', 'Selling Price'),
      'advertising_cost': t('kpiOverview.metrics.advertisingCost', 'Advertising Cost'),
      'advertising_revenue': t('kpiOverview.metrics.advertisingRevenue', 'Advertising Revenue'),
      'total_expenses': t('kpiOverview.metrics.totalExpenses', 'Total Expenses'),
      'total_revenue': t('kpiOverview.metrics.totalRevenue', 'Total Revenue'),
      'expenses': t('kpiOverview.metrics.expenses', 'Expenses'),
      'refunds': t('kpiOverview.metrics.refunds', 'Refunds')
    };
    return metricMap[key] || key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()); // Capitalize words
  };

  const formatColumnName = (key) => {
    const { start_date, end_date, selection_type } = summeryFilterData;

    const currentLocale = language?.language || i18n.language || 'en';
    const start = dayjs(start_date).locale(currentLocale);
    const end = dayjs(end_date).locale(currentLocale);

    const getOrdinal = (n) => {
      const s = ["th", "st", "nd", "rd"];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    };

    const getWeekLabel = (date) => {
      const startOfMonth = date.startOf("month");
      const offset = date.week() - startOfMonth.week();
      const weekOfMonth = offset + 1;
      return `${date.format("MMMM")} - ${getOrdinal(weekOfMonth)} Week`;
    };

    const fallbackFormat = (key) =>
      key
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    switch (selection_type) {
      case "this_month": {
        const thisMonth = start.format("MMMM YYYY");
        const lastMonth = start.subtract(1, "month").format("MMMM YYYY");
        const projectedMonth = end.format("MMMM YYYY");
        const thisMonthLastYear = start.subtract(1, "year").format("MMMM YYYY");

        const map = {
          this_month: thisMonth,
          this_month_ratio: `${thisMonth} ${t('kpiOverview.ratio', 'Ratio')}`,
          projected_month: `${t('kpiOverview.projected', 'Projected')} ${projectedMonth}`,
          projected_month_ratio: `${t('kpiOverview.projected', 'Projected')} ${projectedMonth} ${t('kpiOverview.ratio', 'Ratio')}`,
          last_month: lastMonth,
          last_month_ratio: `${lastMonth} ${t('kpiOverview.ratio', 'Ratio')}`,
          variance: t('kpiOverview.variance', 'Variance'),
          variance_pect: t('kpiOverview.variancePect', 'Variance Pect'),
          this_month_last_year: thisMonthLastYear,
          tmly_variance: `${t('kpiOverview.tmly', 'Tmly')} ${t('kpiOverview.variance', 'Variance')}`,
          tmly_variance_pect: `${t('kpiOverview.tmly', 'Tmly')} ${t('kpiOverview.variancePect', 'Variance Pect')}`,
        };

        return map[key] || fallbackFormat(key);
      }

      case "last_month": {
        const lastMonth = start.format("MMMM YYYY");
        const prevMonth = start.subtract(1, "month").format("MMMM YYYY");
        const lastMonthLastYear = start.subtract(1, "year").format("MMMM YYYY");

        const map = {
          last_month: lastMonth,
          last_month_ratio: `${lastMonth} ${t('kpiOverview.ratio', 'Ratio')}`,
          previous_month: prevMonth,
          previous_month_ratio: `${prevMonth} ${t('kpiOverview.ratio', 'Ratio')}`,
          variance: t('kpiOverview.variance', 'Variance'),
          variance_pect: t('kpiOverview.variancePect', 'Variance Pect'),
          last_month_last_year: lastMonthLastYear,
          lmly_variance: `${t('kpiOverview.lmly', 'Lmly')} ${t('kpiOverview.variance', 'Variance')}`,
          lmly_variance_pect: `${t('kpiOverview.lmly', 'Lmly')} ${t('kpiOverview.variancePect', 'Variance Pect')}`,
        };

        return map[key] || fallbackFormat(key);
      }

      case "this_week": {
        const thisWeek = getWeekLabel(start);
        const lastWeek = getWeekLabel(start.subtract(1, "week"));
        const projectedWeek = getWeekLabel(end);
        const lastYearThisWeek = getWeekLabel(start.subtract(1, "year"));

        const map = {
          this_week: thisWeek,
          this_week_ratio: `${thisWeek} ${t('kpiOverview.ratio', 'Ratio')}`,
          projected_week: `${t('kpiOverview.projected', 'Projected')} ${projectedWeek}`,
          projected_week_ratio: `${t('kpiOverview.projected', 'Projected')} ${projectedWeek} ${t('kpiOverview.ratio', 'Ratio')}`,
          last_week: lastWeek,
          last_week_ratio: `${lastWeek} ${t('kpiOverview.ratio', 'Ratio')}`,
          variance: t('kpiOverview.variance', 'Variance'),
          variance_pect: t('kpiOverview.variancePect', 'Variance Pect'),
          last_year_this_week: lastYearThisWeek,
          lytw_variance: `LYTW ${t('kpiOverview.variance', 'Variance')}`,
          lytw_variance_pect: `LYTW ${t('kpiOverview.variancePect', 'Variance Pect')}`,
        };

        return map[key] || fallbackFormat(key);
      }

      case "last_week": {
        const lastWeek = getWeekLabel(start);
        const weekBefore = getWeekLabel(start.subtract(1, "week"));
        const lastYearLastWeek = getWeekLabel(start.subtract(1, "year"));

        const map = {
          last_week: lastWeek,
          last_week_ratio: `${lastWeek} ${t('kpiOverview.ratio', 'Ratio')}`,
          last_week_before: weekBefore,
          last_week_before_ratio: `${weekBefore} ${t('kpiOverview.ratio', 'Ratio')}`,
          variance: t('kpiOverview.variance', 'Variance'),
          variance_pect: t('kpiOverview.variancePect', 'Variance Pect'),
          last_year_last_week: lastYearLastWeek,
          lylw_variance: `LYLW ${t('kpiOverview.variance', 'Variance')}`,
          lylw_variance_pect: `LYLW ${t('kpiOverview.variancePect', 'Variance Pect')}`,
        };

        return map[key] || fallbackFormat(key);
      }

      case "this_year": {
        const year = start.year();
        const map = {
          this_year_total: `${t('kpiOverview.total', 'Total')} ${year}`,
          last_year_total: `${t('kpiOverview.total', 'Total')} ${year - 1}`,
          projected_year: `${t('kpiOverview.projected', 'Projected')} ${year}`,
          variance: t('kpiOverview.variance', 'Variance'),
          variance_pect: t('kpiOverview.variancePect', 'Variance Pect'),
        };

        const quarterMatch = key.match(/^this_year_q(\d)(_ratio)?$/);
        if (quarterMatch) {
          const quarter = quarterMatch[1];
          const isRatio = quarterMatch[2];
          const label = `Q${quarter} ${year}`;
          return isRatio ? `${label} ${t('kpiOverview.ratio', 'Ratio')}` : label;
        }

        return map[key] || fallbackFormat(key);
      }

      case "last_year": {
        const year = start.year();
        const map = {
          last_year_total: `${t('kpiOverview.total', 'Total')} ${year}`,
        };

        const quarterMatch = key.match(/^last_year_q(\d)(_ratio)?$/);
        if (quarterMatch) {
          const quarter = quarterMatch[1];
          const isRatio = quarterMatch[2];
          const label = `Q${quarter} ${year}`;
          return isRatio ? `${label} ${t('kpiOverview.ratio', 'Ratio')}` : label;
        }

        return map[key] || fallbackFormat(key);
      }

      default:
        return fallbackFormat(key);
    }
  };

  const transformSummaryData = (apiData) => {
    const columnKeys = Object.keys(apiData).filter(
      (key) => typeof apiData[key] === "object"
    );

    // console.log(columnKeys, "columnKeys");

    const metricKeys = Object.keys(apiData[columnKeys[0]] || {});

    const columns = [
      {
        title: t('kpiOverview.category', 'Category'),
        dataIndex: "category",
        key: "category",
        width: 200,
        rowScope: "row",
        // fixed: "left",
      },
      ...columnKeys.map((colKey) => ({
        title: formatColumnName(colKey, summeryFilterData),
        dataIndex: colKey,
        key: colKey,
      })),
    ];

    const dataSource = metricKeys.map((metric) => {
      const row = {
        key: metric,
        category: formatMetricName(metric),
      };

      columnKeys.forEach((colKey) => {
        row[colKey] = apiData[colKey]?.[metric] ?? "-";
      });

      return row;
    });

    return { columns, dataSource };
  };

  const { columns, dataSource } = useMemo(() => {
    if (Object.keys(summaryData)?.length > 0) {
      return transformSummaryData(summaryData);
    }
    return [];
  }, [summaryData, language?.language, i18n.language, summeryFilterData]);

  // console.log(columns, "columns", dataSource, "dataSource");

  const handleGraphChange = (data, title) => {
    setGraphDataLoading(true);
    setTimeout(() => {
      setGraphDataLoading(false);
    }, 1000);
    setGraphTitle(title);
    setGraphData(data);
  };

  return (
    <>
      <Space direction="vertical" size="large">
        <Flex justify="flex-end">
          <Space size={16}>
            <DatePicker
              value={dayjs(filterData.start_date)}
              onChange={(date, dateString) => {
                if (date) {
                  const startOfWeek = date.format("YYYY-MM-DD");
                  const endOfWeek = date.endOf("week").format("YYYY-MM-DD");

                  // console.log(`Selected week: ${startOfWeek} to ${endOfWeek}`);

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
        </Flex>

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
                  style={{ height: "400px" }}
                  justify="center"
                  align="center"
                >
                  <Spin size="large" />{" "}
                </Flex>
              ) : (
                <>
                  {" "}
                  {graphData.length > 0 ? (
                    <div className="mt-10">
                      <MetricsChart data={graphData} title={graphTitle} />
                    </div>
                  ) : (
                    <Flex
                      style={{ height: "400px" }}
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
          <Card
            title={t('kpiOverview.financialSummary', 'Financial Summary')}
            extra={
              <>
                <Flex align="center" justify="start">
                  <Tag
                    bordered={false}
                    style={{ height: "28px", padding: "4px" }}
                    color="#073b4c"
                  >
                    {summeryFilterData?.selection_type
                      .split("_")
                      .map(
                        (word) => word.charAt(0).toUpperCase() + word.slice(1)
                      )
                      .join(" ")}
                  </Tag>

                  <DatePicker.RangePicker
                    style={{ width: "230px" }}
                    presets={rangePresetsCustom}
                    value={[
                      dayjs(summeryFilterData?.start_date).startOf("day"),
                      dayjs(summeryFilterData?.end_date).endOf("day"),
                    ]}
                    onChange={(date, dateString) => {
                      const selectedStart = dayjs(date[0]).startOf("day");
                      const selectedEnd = dayjs(date[1]).endOf("day");

                      // Default to "custom"
                      let selectedType = "custom";

                      for (const preset of rangePresetsCustom) {
                        const [presetStart, presetEnd] = preset.value;

                        if (
                          selectedStart.isSame(presetStart.startOf("day")) &&
                          selectedEnd.isSame(presetEnd.endOf("day"))
                        ) {
                          // Convert label like "This Month" to "this_month"
                          selectedType = preset.label
                            .toLowerCase()
                            .replace(/\s+/g, "_");
                          break;
                        }
                      }

                      console.log(selectedType, "selectedType");
                      console.log(date[0], date[1], "date");

                      setSummeryFilterData((prev) => ({
                        ...prev,
                        selection_type: selectedType,
                        start_date: date[0].format("YYYY-MM-DD"),
                        end_date: date[1].format("YYYY-MM-DD"),
                      }));
                    }}
                  />
                </Flex>
              </>
            }
          >
            {summaryDataLoading ? (
              <Flex style={{ height: "400px" }} justify="center" align="center">
                <Spin size="large" />{" "}
              </Flex>
            ) : (
              <>
                {" "}
                {dataSource && dataSource.length > 0 ? (
                  <Table
                    columns={columns}
                    size="small"
                    dataSource={dataSource}
                    pagination={false}
                    scroll={{ x: "max-content" }}
                    loading={summaryDataLoading}
                    bordered
                  />
                ) : (
                  <Flex
                    style={{ height: "400px" }}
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
    </>
  );
};

export default KPIOverView;
