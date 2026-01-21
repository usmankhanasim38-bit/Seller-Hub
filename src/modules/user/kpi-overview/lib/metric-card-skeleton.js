import React from "react";
import { Card, Flex, Skeleton } from "antd";
import styled from "styled-components";

const StyledSkeletonCard = styled(Card)`
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
`;

const TitleSkeleton = styled(Skeleton.Input)`
  width: 120px !important;
  height: 22px !important;
`;

const ValueSkeleton = styled(Skeleton.Input)`
  width: 100px !important;
  height: 32px !important;
`;

const SmallSkeleton = styled(Skeleton.Input)`
  width: 100px !important;
  height: 16px !important;
`;

const MiniChartSkeleton = styled.div`
  width: 60px;
  height: 25px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: pulse 1.5s infinite;
  border-radius: 4px;
  margin-block-start: 8px;

  @keyframes pulse {
    0% {
      background-position: 0% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }
`;

const MetricsCardSkeleton = () => {
  return (
    <StyledSkeletonCard style={{ padding: "8px" }}>
      <Flex vertical style={{ height: "100%" }}>
        <Flex justify="space-between">
          <TitleSkeleton active={true} size="small" />
          {/* <Skeleton.Avatar size="small" active={true} shape="circle" /> */}
        </Flex>
        <Flex
          justify="space-between"
          align="start"
          style={{ marginTop: "12px" }}
        >
          <div>
            {/* <Skeleton.Input
              active={true}
              size={"large"}
              block={false}
              style={{ width: 100 }}
            /> */}
            <Skeleton.Node active={true} style={{ width: 160, height: 30 }} />
            {/* <SmallSkeleton active={true} size="large" /> */}

            {/* <div style={{ marginTop: "8px" }}>
              <SmallSkeleton active={true} size="small" />
            </div> */}
            {/* <div style={{ marginTop: "8px" }}>
              <SmallSkeleton active={true} size="small" />
            </div>
            <div style={{ marginTop: "4px" }}>
              <SmallSkeleton active={true} size="small" />
            </div> */}
          </div>

          {/* <Flex vertical align="end" style={{ width: "70px" }}>
            <SmallSkeleton active={true} size="small" />
            <div style={{ marginTop: "4px" }}>
              <SmallSkeleton active={true} size="small" />
            </div>
            <MiniChartSkeleton />
          </Flex> */}
        </Flex>
      </Flex>
    </StyledSkeletonCard>
  );
};

// Usage example for a grid of skeleton cards
const MetricsSkeletonGrid = ({ count = 8 }) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
        gap: "16px",
      }}
    >
      {Array(count)
        .fill(null)
        .map((_, index) => (
          <MetricsCardSkeleton key={index} />
        ))}
    </div>
  );
};

export { MetricsCardSkeleton, MetricsSkeletonGrid };
