import React from "react";
import { useTranslation } from "react-i18next";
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

import LoadingSkeleton from "./loading-cards";
import { capitalizeFirstLetter } from "../../../../../config";
import { StyledWrapper } from "../style";

const { Text, Title } = Typography;

const ShipmentCard = ({
  data,
  loading,
  loadingMore,
  status,
  onShipmentClick,
  onScroll,
  totalCount,
}) => {
  const { t } = useTranslation();
  const statusConfig = {
    received: {
      title: t('orderSummary.received', 'Received'),
      color: "#22c55e",
      icon: <ShoppingOutlined />,
    },
    active: {
      title: t('orderSummary.active', 'Active'),
      color: "#3b82f6",
      icon: <ShoppingOutlined />,
    },
    delivered: {
      title: t('orderSummary.delivered', 'Delivered'),
      color: "#a855f7",
      icon: <ShoppingOutlined />,
    },
  };

  const config = statusConfig[status];
  const hasReachedEnd = data?.shipments?.length >= totalCount;

  return (
    <Col xs={24} md={24} lg={8}>
      <StyledWrapper>
        <Card
          className="shipment-card"
          title={
            <div className="card-title" style={{ color: config.color }}>
              <span className="title-icon">{config.icon}</span>
              <Title level={5} className="title-text">
                {config.title}
              </Title>
              <Badge
                className="status-badge"
                count={totalCount || 0}
                style={{ backgroundColor: config.color }}
                overflowCount={99999}
                showZero
              />
            </div>
          }
        >
          <div className="scrollable-content" onScroll={onScroll}>
            {loading ? (
              <LoadingSkeleton />
            ) : data?.shipments?.length === 0 ? (
              <Empty description={t('orderSummary.noDataAvailable', 'No shipments found')} />
            ) : (
              <>
                <List
                  dataSource={data?.shipments || []}
                  renderItem={(item) => (
                    <List.Item
                      className="order-item"
                      onClick={() => onShipmentClick(item.shipment_id)}
                    >
                      <div className="order-content">
                        <Flex
                          className="mb-2"
                          justify="space-between"
                          align="start"
                        >
                          <Flex vertical="true">
                            <Text strong style={{ fontSize: "16px" }} underline>
                              {item.shipment_id}
                            </Text>
                            <Space className="info-row">
                              <Text
                                type="secondary"
                                style={{ fontSize: "12px" }}
                              >
                                {new Date(item.event_date).toLocaleDateString()}
                              </Text>
                            </Space>
                          </Flex>

                          <Tag
                            className="status-tag"
                            icon={config.icon}
                            style={{
                              background: `${config.color}15`,
                              color: config.color,
                            }}
                          >
                            <span style={{ textTransform: "capitalize" }}>
                              {capitalizeFirstLetter(item?.shipment_status)}
                            </span>
                          </Tag>
                        </Flex>

                        <Flex vertical="true">
                          <Space className="info-row">
                            <ShoppingOutlined />
                            <Text>{item.total_items} {t('orderSummary.units', 'units')}</Text>
                          </Space>
                          <Space className="info-row">
                            <UserOutlined />
                            <Text>{item.name}</Text>
                          </Space>
                        </Flex>
                      </div>
                    </List.Item>
                  )}
                />
                {loadingMore && (
                  <div className="spinner-container">
                    <Spin />
                  </div>
                )}
                {hasReachedEnd && !loadingMore && (
                  <div className="end-message">
                    You've reached the end of the list
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      </StyledWrapper>
    </Col>
  );
};

export default ShipmentCard;
