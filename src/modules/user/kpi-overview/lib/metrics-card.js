import React from "react";
import { Card, Flex, Typography, Tooltip } from "antd";
import { CaretDownOutlined, CaretUpOutlined } from "@ant-design/icons";
import styled, { css } from "styled-components";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { formatNumber } from "../../../../config";
import { StyledMetricsCard } from "../style";
import { useTranslation } from "react-i18next";

const { Text } = Typography;

const MetricsCard = ({
  title,
  value,
  weekAvg,
  range,
  change,
  status,
  graph,
  miniChartData,
  difference,
  handleGraphChange,
}) => {
  const { t } = useTranslation();
  const changeValue = parseFloat(change);
  const isNegative = changeValue < 0;
  const isPercentage = title.includes("Ratio") || title.includes("Margin");

  const miniChartOptions = {
    chart: {
      type: "line",
      height: 35,
      width: 80,
      backgroundColor: "transparent",
      margin: [0, 0, 0, 0],
    },
    title: { text: "" },
    xAxis: { visible: false },
    yAxis: { visible: false },
    series: [
      {
        data: miniChartData || [65, 63, 60, 58, 55, 53, 50],
        color: isNegative ? "#dc3545" : "#28a745",
        lineWidth: 1.5,
        marker: { enabled: false },
      },
    ],
    credits: { enabled: false },
    legend: { enabled: false },
    tooltip: { enabled: false },
  };

  return (
    <StyledMetricsCard
      onClick={() => handleGraphChange(graph, title)}
      status={status}
    >
      <Flex justify="space-between" align="flex-start">
        <Text className="metrics-title">{title}</Text>
        <Flex className="status-icon">
          {status === "Rising" ? (
            <CaretUpOutlined />
          ) : status === "Falling" ? (
            <CaretDownOutlined />
          ) : null}
        </Flex>
      </Flex>

      <Flex justify="space-between" align="flex-start" style={{ flex: 1 }}>
        <div>
          <Text className={`metrics-value ${isPercentage ? "percentage" : ""}`}>
            {isPercentage
              ? `${Number(value).toFixed(2)}%`
              : formatNumber(value, true)}
          </Text>
          <Tooltip title={t('kpiOverview.tooltips.previousValue', 'Previous Value')}>
            <Text className="metrics-subvalue">
              {formatNumber(weekAvg, true)}
            </Text>
          </Tooltip>
        </div>

        <div className="change-container">
          <Tooltip title={t('kpiOverview.tooltips.difference', 'Difference')}>
            <Text className={`change-value ${isNegative ? "" : "positive"}`}>
              {formatNumber(difference)}
            </Text>
          </Tooltip>
          <Tooltip title={t('kpiOverview.tooltips.percentChange', 'Percent Change')}>
            <Text
              className={`change-value percentage ${
                isNegative ? "" : "positive"
              }`}
            >
              {Math.abs(changeValue).toFixed(2)}
            </Text>
          </Tooltip>
        </div>
      </Flex>
    </StyledMetricsCard>
  );
};

export default MetricsCard;
