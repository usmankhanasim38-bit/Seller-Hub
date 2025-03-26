import React from "react";
import { Card, Flex, Typography, Tooltip } from "antd";
import { CaretDownOutlined, CaretUpOutlined } from "@ant-design/icons";
import styled, { css } from "styled-components";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { formatNumber } from "../../../../config";

const { Text } = Typography;

const StyledCard = styled(Card)`
  border-radius: 8px;
  overflow: hidden;
  height: 140px; /* Increased height */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  transition: transform 0.2s ease-in-out;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  }

  .ant-card-body {
    padding: 16px; /* Increased padding */
    height: 100%;
  }

  ${(props) =>
    props.status === "Falling" &&
    css`
      border-left: 4px solid #dc3545;
      .status-icon {
        color: #dc3545;
      }
    `}

  ${(props) =>
    props.status === "Rising" &&
    css`
      border-left: 4px solid #28a745;
      .status-icon {
        color: #28a745;
      }
    `}

   ${(props) =>
    props.status === "Neutral" &&
    css`
      border-left: 4px solid #6c757d;
      .status-icon {
        color: #6c757d;
      }
    `}
`;

const Title = styled(Text)`
  font-size: 18px; /* Increased font size */
  font-weight: 600;
  color: #333;
  margin-bottom: 8px; /* Increased margin */
  display: block;
`;

const MainValue = styled(Text)`
  font-size: 22px; /* Increased font size */
  font-weight: bold;
  display: block;
  line-height: 1.2;
  margin: 8px 0; /* Added margin */
`;

const SubValue = styled(Text)`
  font-size: 14px; /* Increased font size */
  color: #666;
  display: block;
  margin: 6px 0; /* Increased margin */
`;

const RangeValue = styled(Text)`
  font-size: 12px; /* Increased font size */
  color: #999;
  display: block;
  margin-top: 4px; /* Increased margin */
`;

const Change = styled(Text)`
  font-size: 14px; /* Increased font size */
  font-weight: 600;
  color: ${(props) => (props.type === "negative" ? "#dc3545" : "#28a745")};
  text-align: right;
  margin: 4px 0; /* Added margin */
`;

const StatusIconContainer = styled(Flex)`
  align-items: flex-end;
  margin-bottom: 6px; /* Increased margin */
`;

const StatusIcon = styled(Flex)`
  color: #6c757d;
  font-size: 18px; /* Increased font size */
  padding-left: 6px; /* Increased padding */
`;

const MiniChartContainer = styled.div`
  width: 80px; /* Increased width of the mini chart */
  height: 35px; /* Increased height of the mini chart */
  margin-top: 8px; /* Added margin */
`;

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
  const changeValue = parseFloat(change);
  const isNegative = changeValue < 0;

  const miniChartOptions = {
    chart: {
      type: "line",
      height: 35, // increased height for mini chart
      width: 80, // increased width for mini chart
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
    <StyledCard
      onClick={() => handleGraphChange(graph, title)}
      status={status}
      bodyStyle={{ padding: "16px" }}
    >
      <Flex vertical style={{ height: "100%" }}>
        <Flex align="center" justify="space-between">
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
        <Flex
          className="cursor-pointer"
          justify="space-between"
          align="start"
          style={{ flex: 1 }}
        >
          <div>
            <MainValue>
              {title.includes("Ratio") || title.includes("Margin")
                ? `${Number(value).toFixed(2)}%`
                : `${formatNumber(value, true)}`}
            </MainValue>
            <Tooltip title="Previous Value">
              <SubValue>{` ${formatNumber(weekAvg, true)} `}</SubValue>
            </Tooltip>

            {/* <RangeValue>52-Week Range</RangeValue>
            <RangeValue>{range}</RangeValue> */}
          </div>
          <Flex vertical align="center" style={{ width: "90px" }}>
            {" "}
            {/* Increased width */}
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
            {/* <MiniChartContainer>
              <HighchartsReact
                highcharts={Highcharts}
                options={miniChartOptions}
              />
            </MiniChartContainer> */}
          </Flex>
        </Flex>
      </Flex>
    </StyledCard>
  );
};

export default MetricsCard;
