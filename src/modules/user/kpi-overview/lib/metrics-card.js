// Updated MetricsCard.jsx
import React from "react";
import { Card, Flex, Typography, Tooltip } from "antd";
import { CaretDownOutlined, CaretUpOutlined } from "@ant-design/icons";
import styled, { css } from "styled-components";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { formatNumber } from "../../../../config";

const { Text } = Typography;

const StyledCard = styled(Card)`
  border-radius: 6px;
  overflow: hidden;
  height: 100%;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s ease-in-out;

  &:hover {
    transform: translateY(-2px);
  }

  .ant-card-body {
    padding: 8px; /* Reduced padding */
  }

  ${(props) =>
    props.status === "Falling" &&
    css`
      border-left: 3px solid #dc3545;
      .status-icon {
        color: #dc3545;
      }
    `}

  ${(props) =>
    props.status === "Rising" &&
    css`
      border-left: 3px solid #28a745;
      .status-icon {
        color: #28a745;
      }
    `}

   ${(props) =>
    props.status === "Neutral" &&
    css`
      border-left: 3px solid #6c757d;
      .status-icon {
        color: #6c757d;
      }
    `}
`;

const Title = styled(Text)`
  font-size: 12px; /* Reduced font size */
  font-weight: 500;
  color: #333;
  margin-bottom: 3px; /* Reduced margin */
  display: block;
`;

const MainValue = styled(Text)`
  font-size: 16px; /* Reduced font size */
  font-weight: bold;
  display: block;
  line-height: 1.1;
`;

const SubValue = styled(Text)`
  font-size: 10px; /* Reduced font size */
  color: #666;
  display: block;
  margin: 3px 0; /* Reduced margin */
`;

const RangeValue = styled(Text)`
  font-size: 10px; /* Reduced font size */
  color: #999;
  display: block;
  margin-top: 1px; /* Reduced margin */
`;

const Change = styled(Text)`
  font-size: 10px; /* Reduced font size */
  font-weight: 500;
  color: ${(props) => (props.type === "negative" ? "#dc3545" : "#28a745")};
  text-align: right;
`;

const StatusIconContainer = styled(Flex)`
  align-items: flex-end;
  margin-bottom: 3px; /* Reduced margin */
`;

const StatusIcon = styled(Flex)`
  color: #6c757d;
  font-size: 14px; /* Reduced font size */
  padding-left: 4px; /* Reduced padding */
`;

const MiniChartContainer = styled.div`
  width: 60px; /* Further Reduced width of the mini chart */
  height: 25px; /* Further Reduced height of the mini chart */
`;

const MetricsCard = ({
  title,
  value,
  weekAvg,
  range,
  change,
  status,
  miniChartData,
  difference,
}) => {
  const changeValue = parseFloat(change);
  const isNegative = changeValue < 0;

  const miniChartOptions = {
    chart: {
      type: "line",
      height: 25, // adjusted height for mini chart
      width: 60, // adjusted width for mini chart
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
        lineWidth: 1,
        marker: { enabled: false },
      },
    ],
    credits: { enabled: false },
    legend: { enabled: false },
    tooltip: { enabled: false },
  };

  return (
    <StyledCard status={status} bodyStyle={{ padding: "8px" }}>
      <Flex vertical style={{ height: "100%" }}>
        <Flex justify="space-between">
          <Title>{title}</Title>
          <StatusIconContainer>
            <StatusIcon className="status-icon">
              {status === "Rising" ? (
                <CaretUpOutlined />
              ) : status === "Falling" ? (
                <CaretDownOutlined />
              ) : (
                ""
              )}
            </StatusIcon>
          </StatusIconContainer>
        </Flex>
        <Flex justify="space-between" align="start">
          <div>
            <MainValue>
              {title.includes("Ratio") || title.includes("Margin")
                ? `${value}%`
                : `${formatNumber(value, true)}`}
            </MainValue>
            <SubValue>{` ${formatNumber(weekAvg, true)} `}</SubValue>
            {/* <RangeValue>52-Week Range</RangeValue>
            <RangeValue>{range}</RangeValue> */}
          </div>
          <Flex vertical align="end" style={{ width: "70px" }}>
            {" "}
            {/* Reduced width */}
            <Tooltip title="Difference">
              <Change type={isNegative ? "negative" : "positive"}>
                {isNegative ? "" : "+"}
                {formatNumber(difference, true)}
              </Change>
            </Tooltip>
            <Tooltip title="Percent Change">
              <Change type={isNegative ? "negative" : "positive"}>
                {isNegative ? "" : "+"}
                {change}%
              </Change>
            </Tooltip>
            <MiniChartContainer>
              <HighchartsReact
                highcharts={Highcharts}
                options={miniChartOptions}
              />
            </MiniChartContainer>
          </Flex>
        </Flex>
      </Flex>
    </StyledCard>
  );
};

export default MetricsCard;
