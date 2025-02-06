import React from "react";
import {
  Col,
  List,
  Typography,
  Flex,
  Tag,
  Card,
  Space,
  Badge,
  Spin,
  Empty,
} from "antd";
import { ShoppingOutlined, UserOutlined } from "@ant-design/icons";
import styled from "styled-components";
import LoadingSkeleton from "./loading-cards";
import { capitalizeFirstLetter } from "../../../../../config";

const { Text, Title } = Typography;

// Styled components remain the same as your original code
const StyledCard = styled(Card)`
  height: 100%;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

  .ant-card-head {
    border-bottom: none;
    padding: 16px 24px;

    .ant-card-head-title {
      padding: 0;
    }
  }

  .ant-card-body {
    padding: 0 16px 16px;
  }
`;

const OrderItem = styled(List.Item)`
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  padding: 0;
  overflow: hidden;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  &:last-child {
    margin-bottom: 0;
  }
`;

const OrderContent = styled.div`
  padding-inline: 16px;
  width: 100%;
`;

const InfoRow = styled(Space)`
  color: #666;
  font-size: 14px;
`;

const StatusBadge = styled(Badge)`
  .ant-badge-count {
    background: ${(props) => props.$color};
    font-weight: normal;
    font-size: 14px;
    padding: 0 8px;
    border-radius: 4px;
    box-shadow: none;
  }
`;

const CardTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;

  .title-icon {
    font-size: 20px;
    color: ${(props) => props.$color};
  }

  .title-text {
    font-size: 16px;
    font-weight: 600;
    margin: 0;
  }
`;

const StyledTag = styled(Tag)`
  border-radius: 4px;
  padding: 4px 8px;
  margin: 0;
  border: none;
  background: ${(props) => `${props.$color}15`};
  color: ${(props) => props.$color};
`;

const ScrollableContent = styled.div`
  height: 475px;
  overflow-y: auto;
  padding: 16px;
  margin-bottom: 16px;
`;

const SpinnerContainer = styled.div`
  padding: 22px;
  display: flex;
  justify-content: center;
`;
const EndMessage = styled.div`
  text-align: center;
  padding: 12px;
  color: #666;
  font-size: 14px;
`;

const ShipmentCard = ({
  data,
  loading,
  loadingMore,
  status,
  onShipmentClick,
  onScroll,
  totalCount,
}) => {
  const statusConfig = {
    received: {
      title: "Received",
      color: "#22c55e",
      icon: <ShoppingOutlined />,
    },
    active: {
      title: "Active",
      color: "#3b82f6",
      icon: <ShoppingOutlined />,
    },
    delivered: {
      title: "Delivered",
      color: "#a855f7",
      icon: <ShoppingOutlined />,
    },
  };

  const config = statusConfig[status];
  const hasReachedEnd = data?.shipments?.length >= totalCount;

  return (
    <Col xs={24} md={24} lg={8}>
      <StyledCard
        title={
          <CardTitle $color={config.color}>
            <span className="title-icon">{config.icon}</span>
            <Title level={5} className="title-text">
              {config.title}
            </Title>
            <StatusBadge
              count={totalCount || 0}
              $color={config.color}
              overflowCount={99999}
              showZero
            />
          </CardTitle>
        }
      >
        <ScrollableContent onScroll={onScroll}>
          {loading ? (
            <LoadingSkeleton />
          ) : data?.shipments?.length === 0 ? (
            <Empty description="No shipments found" />
          ) : (
            <>
              <List
                dataSource={data?.shipments || []}
                renderItem={(item) => (
                  <OrderItem onClick={() => onShipmentClick(item.shipment_id)}>
                    <OrderContent>
                      <Flex
                        className="mb-2"
                        justify="space-between"
                        align="start"
                      >
                        <Flex vertical="true">
                          <Text strong style={{ fontSize: "16px" }} underline>
                            {item.shipment_id}
                          </Text>
                          <InfoRow>
                            <Text type="secondary" style={{ fontSize: "12px" }}>
                              {new Date(item.event_date).toLocaleDateString()}
                            </Text>
                          </InfoRow>
                        </Flex>

                        <StyledTag icon={config.icon} $color={config.color}>
                          <span style={{ textTransform: "capitalize" }}>
                            {capitalizeFirstLetter(item?.shipment_status)}
                          </span>
                        </StyledTag>
                      </Flex>

                      <Flex vertical="true">
                        <InfoRow>
                          <ShoppingOutlined />
                          <Text>{item.total_items} units</Text>
                        </InfoRow>
                        <InfoRow>
                          <UserOutlined />
                          <Text>{item.name}</Text>
                        </InfoRow>
                      </Flex>
                    </OrderContent>
                  </OrderItem>
                )}
              />
              {loadingMore && (
                <SpinnerContainer>
                  <Spin />
                </SpinnerContainer>
              )}
              {hasReachedEnd && !loadingMore && (
                <EndMessage>You've reached the end of the list</EndMessage>
              )}
            </>
          )}
        </ScrollableContent>
      </StyledCard>
    </Col>
  );
};

export default ShipmentCard;
