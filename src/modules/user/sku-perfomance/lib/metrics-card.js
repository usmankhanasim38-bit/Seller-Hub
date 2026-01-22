import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Typography, Card, Skeleton } from "antd";
import styled from "styled-components";
import { CaretUpOutlined, CaretDownOutlined } from "@ant-design/icons";
import { AddCommas, formatNumber, primaryColor } from "../../../../config";

const { Title, Text } = Typography;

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
  border-inline-end: 1px solid #f0f2f5;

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

export const MetricCard = ({
  title,
  value,
  prevYear,
  prevPeriod,
  format = "number",
  loading = false,
  currency,
}) => {
  const { t } = useTranslation();
  const formatValue = (val) => {
    if (format === "percent") return `${formatNumber(val)}%`;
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
      <>
        <Title level={5} style={{ margin: 0, color: primaryColor }}>
          {title}
        </Title>
        <MetricValue>
          <span>
            {format === "currency"
              ? formatNumber(value, true)
              : formatValue(value)}
          </span>
        </MetricValue>
        <ComparisonGrid>
          <ComparisonItem value={prevYear}>
            <div className="label">{t('skuPerformance.previousYear', 'Previous year')}</div>
            <div className="value">{renderChange(prevYear)}</div>
          </ComparisonItem>
          <ComparisonItem value={prevPeriod}>
            <div className="label">{t('skuPerformance.previousPeriod', 'Previous Period')}</div>
            <div className="value">{renderChange(prevPeriod)}</div>
          </ComparisonItem>
        </ComparisonGrid>
      </>
    </StyledCard>
  );
};

export const MetricCardLoading = () => {
  return (
    <StyledCard>
      <>
        {/* <Skeleton.Input
            active
            size="small"
            style={{ width: "60%", marginBottom: 8 }}
          /> */}
        <Skeleton.Input
          active
          size="large"
          style={{ width: "80%", marginBottom: 32 }}
        />
        <ComparisonGrid>
          <div>
            <Skeleton.Input
              active
              size="small"
              style={{ width: "80%", marginBottom: 4 }}
            />
            {/* <Skeleton.Input active size="small" style={{ width: "60%" }} /> */}
          </div>
          {/* <div>
            <Skeleton.Input
              active
              size="small"
              style={{ width: "80%", marginBottom: 4 }}
            />
            <Skeleton.Input active size="small" style={{ width: "60%" }} />
          </div> */}
        </ComparisonGrid>
      </>
    </StyledCard>
  );
};
