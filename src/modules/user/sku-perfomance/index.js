// MetricCard.js
import React from "react";

import {
  Layout,
  Select,
  DatePicker,
  Space,
  Typography,
  Card,
  Table,
} from "antd";
import styled from "styled-components";
import { CaretUpOutlined, CaretDownOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { primaryColor } from "../../../config";

const { Title, Text } = Typography;

const { RangePicker } = DatePicker;

const FilterContainer = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
  .ant-space {
    flex-wrap: wrap;
  }
`;

const MetricGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
`;

const StyledCard = styled(Card)`
  height: 100%;
  .ant-card-body {
    padding: 16px;
  }
`;

const MetricValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  margin: 8px 0;
`;

const ComparisonGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const ComparisonItem = styled.div`
  border-right: 1px solid #f0f2f5;

  .label {
    color: rgba(0, 0, 0, 0.45);
    font-size: 12px;
  }
  .value {
    font-size: 12px;
    color: ${(props) =>
      props.value > 0
        ? "#52c41a"
        : props.value < 0
        ? "#f5222d"
        : "rgba(0, 0, 0, 0.45)"};
  }
`;

const MetricCard = ({
  title,
  value,
  prevYear,
  prevPeriod,
  format = "number",
}) => {
  const formatValue = (val) => {
    if (format === "currency") return `${val}€`;
    if (format === "percent") return `${val}%`;
    return val.toLocaleString();
  };

  const renderChange = (value) => {
    if (value === 0) return value + "%";
    const Icon = value > 0 ? CaretUpOutlined : CaretDownOutlined;
    return (
      <>
        <Icon /> {Math.abs(value)}%
      </>
    );
  };

  return (
    <StyledCard>
      <Title level={5} style={{ margin: 0, color: primaryColor }}>
        {title}
      </Title>
      <MetricValue>{formatValue(value)}</MetricValue>
      <ComparisonGrid>
        <ComparisonItem value={prevYear}>
          <div className="label">Previous year</div>
          <div className="value">{renderChange(prevYear)}</div>
        </ComparisonItem>
        <ComparisonItem value={prevPeriod}>
          <div className="label">Previous Period</div>
          <div className="value">{renderChange(prevPeriod)}</div>
        </ComparisonItem>
      </ComparisonGrid>
    </StyledCard>
  );
};

const SkuPerfomance = () => {
  const columns = [
    {
      title: "Month And Year",
      dataIndex: "monthAndYear",
      key: "monthAndYear",
      sorter: (a, b) => a.monthAndYear.localeCompare(b.monthAndYear),
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Overall Revenue",
      dataIndex: "overallRevenue",
      key: "overallRevenue",
      sorter: (a, b) =>
        parseFloat(a.overallRevenue.replace("€", "").replace(".", "")) -
        parseFloat(b.overallRevenue.replace("€", "").replace(".", "")),
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Adv Revenue",
      dataIndex: "advRevenue",
      key: "advRevenue",
      sorter: (a, b) =>
        parseFloat(a.advRevenue.replace("€", "").replace(".", "")) -
        parseFloat(b.advRevenue.replace("€", "").replace(".", "")),
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Adv Spend",
      dataIndex: "advSpend",
      key: "advSpend",
      sorter: (a, b) =>
        parseFloat(a.advSpend.replace("€", "").replace(".", "")) -
        parseFloat(b.advSpend.replace("€", "").replace(".", "")),
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Adv Impressions",
      dataIndex: "advImpressions",
      key: "advImpressions",
      sorter: (a, b) => a.advImpressions - b.advImpressions,
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Organic Impressions",
      dataIndex: "organicImpressions",
      key: "organicImpressions",
      sorter: (a, b) => a.organicImpressions - b.organicImpressions,
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Adv Clicks",
      dataIndex: "advClicks",
      key: "advClicks",
      sorter: (a, b) => a.advClicks - b.advClicks,
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Organic Clicks",
      dataIndex: "organicClicks",
      key: "organicClicks",
      sorter: (a, b) => a.organicClicks - b.organicClicks,
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Add To Cart",
      dataIndex: "addToCart",
      key: "addToCart",
      sorter: (a, b) => a.addToCart - b.addToCart,
      sortDirections: ["ascend", "descend"],
    },
    {
      title: "Organic Add To Cart",
      dataIndex: "organicAddToCart",
      key: "organicAddToCart",
      sorter: (a, b) => a.organicAddToCart - b.organicAddToCart,
      sortDirections: ["ascend", "descend"],
    },
  ];

  const data = [
    {
      key: "1",
      monthAndYear: "May, 2024",
      overallRevenue: "85.937,53€",
      advRevenue: "29.723,55€",
      advSpend: "10.516,82€",
      advImpressions: 10602903,
      organicImpressions: 0,
      advClicks: 37039,
      organicClicks: 0,
      addToCart: 0,
      organicAddToCart: 0,
    },
    {
      key: "2",
      monthAndYear: "April, 2024",
      overallRevenue: "92.194,47€",
      advRevenue: "36.416,83€",
      advSpend: "12.265,65€",
      advImpressions: 12300820,
      organicImpressions: 0,
      advClicks: 44816,
      organicClicks: 0,
      addToCart: 0,
      organicAddToCart: 0,
    },
  ];
  const metrics = [
    {
      title: "Ads Revenue",
      value: 34908,
      prevYear: 0,
      prevPeriod: 1.28,
      format: "currency",
    },
    {
      title: "Ads Spend",
      value: 12161,
      prevYear: 0,
      prevPeriod: -1.63,
      format: "currency",
    },
    {
      title: "Ads Clicks",
      value: 42518,
      prevYear: 0,
      prevPeriod: -6.17,
    },
    {
      title: "Ads Impressions",
      value: 12050337,
      prevYear: 0,
      prevPeriod: -3.76,
    },
    {
      title: "Ads Orders",
      value: 541,
      prevYear: 0,
      prevPeriod: -1.46,
    },
    {
      title: "Ads Click-Thru Rate",
      value: 10.61415,
      prevYear: 0,
      prevPeriod: -6.64,
      format: "percent",
    },
    {
      title: "Overall Revenue",
      value: 98272.13,
      prevYear: 98.25,
      prevPeriod: 7.89,
      format: "currency",
    },
    {
      title: "Orders",
      value: 1470,
      prevYear: 827.47,
      prevPeriod: 4.11,
    },
    {
      title: "Units Ordered",
      value: 1522,
      prevYear: 840.66,
      prevPeriod: 3.61,
    },
    {
      title: "ACOS",
      value: 34.84,
      prevYear: 0,
      prevPeriod: -2.87,
      format: "percent",
    },
    {
      title: "TACOS",
      value: 12.37,
      prevYear: 0,
      prevPeriod: -8.84,
      format: "percent",
    },
    {
      title: "ROAS",
      value: 2.87,
      prevYear: 0,
      prevPeriod: 2.87,
    },
    {
      title: "ROI",
      value: 8.08,
      prevYear: 0,
      prevPeriod: 9.83,
    },
    {
      title: "Views",
      value: 0,
      prevYear: 0,
      prevPeriod: 0,
    },
    {
      title: "Add To Cart",
      value: 0,
      prevYear: 0,
      prevPeriod: 0,
    },
  ];

  return (
    <>
      {" "}
      <FilterContainer>
        <Space size={16}>
          <Select
            defaultValue="category"
            style={{ width: 120 }}
            options={[{ value: "category", label: "Category" }]}
          />
          <Select
            defaultValue="subcategory"
            style={{ width: 120 }}
            options={[{ value: "subcategory", label: "Sub Category" }]}
          />
        </Space>
        <Space size={16}>
          <RangePicker
            defaultValue={[dayjs("2024-04-27"), dayjs("2024-05-27")]}
          />
          <Select
            defaultValue="amazon-it"
            style={{ width: 150 }}
            options={[{ value: "amazon-it", label: "Amazon Seller IT" }]}
          />
        </Space>
      </FilterContainer>
      <MetricGrid>
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </MetricGrid>
      <Card title="Ads Performance" className="mt-5">
        <Table
          columns={columns}
          dataSource={data}
          size="small"
          pagination={false}
          scroll={{ x: "max-content" }}
        />
      </Card>
    </>
  );
};

export default SkuPerfomance;
