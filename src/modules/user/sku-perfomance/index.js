import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Select, DatePicker, Space, Card, Table, message, Empty } from "antd";
import styled from "styled-components";
import dayjs from "dayjs";
import { ConvertParams, formatNumber, rangePresets } from "../../../config";
import { MakeApiCall } from "../../../apis";
import { MetricCard, MetricCardLoading } from "./lib/metrics-card";
import { FilterContainer, MetricGrid } from "./style";

const SkuPerfomance = ({ userData }) => {
  const { t } = useTranslation();
  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [cardDataLoading, setCardDataLoading] = useState(false);
  const [cardData, setCardData] = useState([]);
  const [categoryOptionsLoading, setCategoryOptionsLoading] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);

  const [filterData, setFilterData] = useState({
    start_date: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    end_date: dayjs().format("YYYY-MM-DD"),
    order_status: null,
    sort: null,
    category_id: null,
  });

  const [tableFilterData, setTableFilterData] = useState({
    sort: null,
    category_id: 1,
    year: dayjs().year(),
  });

  useEffect(() => {
    getCategoryOptions();
  }, []);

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

  useEffect(() => {
    getTableData({
      // page: page,
      // "per-page": perPage,
      source: userData?.source,

      seller_type: userData?.seller_type,
      sort: tableFilterData?.sort,
      year: tableFilterData?.year,
    });
  }, [tableFilterData, userData?.source, userData?.seller_type]);

  const getCategoryOptions = async (data) => {
    setCategoryOptionsLoading(true);
    const response = await MakeApiCall(
      `list-categories-name`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      const data = response?.data?.map((item) => {
        return {
          label: item?.name,
          value: item?.id,
        };
      });
      setCategoryOptions(data);
    } else {
      setCategoryOptions([]);
      message.warning(response?.message);
    }
    setCategoryOptionsLoading(false);
  };

  const getTableData = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `performance-table-data${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setTotalPage(response?.data?.length);
      setData(response?.data || []);
    } else {
      setData([]);
      message.warning(response?.message);
    }
    setLoading(false);
  };

  const transformApiData = (apiData) => {
    return Object.keys(apiData).map((key) => ({
      title: key
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" "),
      value: apiData[key].current_value,
      prevYear: apiData[key].previous_percentage,
      prevPeriod: apiData[key].period_percentage,
      format:
        key.includes("Revenue") || key.includes("Spend")
          ? "currency"
          : key.includes("rate")
          ? "percent"
          : "number",
    }));
  };

  const getCardData = async (data) => {
    setCardDataLoading(true);
    const response = await MakeApiCall(
      `performance-card-data${ConvertParams(data)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      const data = transformApiData(response?.data);

      setCardData(data || []);
    } else {
      setData([]);
      message.warning(response?.message);
    }
    setCardDataLoading(false);
  };

  const columns = [
    {
      title: t('skuPerformance.monthAndYear', 'Month And Year'),
      dataIndex: "period",
      key: "period",
      sorter: (a, b) => a.period.localeCompare(b.period), // Sort by period
    },
    // {
    //   title: "Year",
    //   dataIndex: "year",
    //   key: "year",
    //   sorter: (a, b) => a.year - b.year, // Sort by year (numeric)
    // },
    // {
    //   title: "Month",
    //   dataIndex: "month",
    //   key: "month",
    //   sorter: (a, b) => a.month - b.impressions, // Sort by numeric value
    // },
    {
      title: t('skuPerformance.advImpressions', 'Adv Impressions'),
      dataIndex: "impressions",
      key: "impressions",
      sorter: (a, b) => a.impressions - b.impressions,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.organicImpressions', 'Organic Impressions'),
      dataIndex: "organic_impressions",
      key: "organic_impressions",
      sorter: (a, b) => a.organic_impressions - b.organic_impressions,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.advClicks', 'Adv Clicks'),
      dataIndex: "clicks",
      key: "clicks",
      sorter: (a, b) => a.clicks - b.clicks,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.organicClicks', 'Organic Clicks'),
      dataIndex: "organic_clicks",
      key: "organic_clicks",
      sorter: (a, b) => a.organic_clicks - b.organic_clicks,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.unitsOrdered', 'Units Ordered'),
      dataIndex: "unit_ordered",
      key: "unit_ordered",
      sorter: (a, b) => a.unit_ordered - b.unit_ordered,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.overallRevenue', 'Overall Revenue'),
      dataIndex: "overall_revenue",
      key: "overall_revenue",
      sorter: (a, b) => a.overall_revenue - b.overall_revenue,
      render: (text) => <span>{formatNumber(text, true) || "-"}</span>,
    },
    {
      title: t('skuPerformance.advSales', 'Adv Sales'),
      dataIndex: "sales",
      key: "sales",
      sorter: (a, b) => a.sales - b.sales,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.advSpend', 'Adv Spend'),
      dataIndex: "spend",
      key: "spend",
      sorter: (a, b) => a.spend - b.spend,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.itemPrice', 'Item Price'),
      dataIndex: "item_price",
      key: "item_price",
      sorter: (a, b) => a.item_price - b.item_price,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.addToCart', 'Add To Cart'),
      dataIndex: "add_to_cart",
      key: "add_to_cart",
      sorter: (a, b) => a.add_to_cart - b.add_to_cart,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
    {
      title: t('skuPerformance.organicAddToCart', 'Organic Add To Cart'),
      dataIndex: "organic_add_to_cart",
      key: "organic_add_to_cart",
      sorter: (a, b) => a.organic_add_to_cart - b.organic_add_to_cart,
      render: (text) => <span>{formatNumber(text) || "-"}</span>,
    },
  ];

  return (
    <>
      <FilterContainer>
        <Space size={16}>
          <Select
            value={filterData?.category_id}
            placeholder={t('skuPerformance.selectCategory', 'Select Category Id')}
            allowClear
            style={{ minWidth: 160 }}
            options={categoryOptions}
            loading={categoryOptionsLoading}
            onChange={(value) => {
              setFilterData((prev) => ({
                ...prev,
                category_id: value,
              }));
            }}
            onClear={() => {
              setFilterData((prev) => ({
                ...prev,
                category_id: null,
              }));
            }}
          />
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
            }}
          />
        </Space>
      </FilterContainer>
      <MetricGrid>
        {cardDataLoading ? (
          Array.from({ length: 10 }).map((_, index) => (
            <MetricCardLoading key={index} />
          ))
        ) : cardData.length > 0 ? (
          cardData
            .filter(
              (metric) =>
                metric.title !== "View" && metric.title !== "Add To Cart"
            )
            .map((metric, index) => (
              <MetricCard
                key={index}
                {...metric}
                currency={userData?.currency_sign}
              />
            ))
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </MetricGrid>
      <Card
        title={t('skuPerformance.adsPerformance', 'Ads Performance')}
        className="mt-5"
        extra={
          <DatePicker
            value={dayjs().year(tableFilterData.year)}
            onChange={(date) => {
              if (date) {
                setTableFilterData((prev) => ({
                  ...prev,
                  year: date.year(),
                }));
              }
            }}
            picker="year"
          />
        }
      >
        <Table
          dataSource={data}
          columns={columns}
          pagination={false}
          bordered
          scroll={{ x: "max-content" }}
          loading={loading}
        />
      </Card>
    </>
  );
};

export default SkuPerfomance;
