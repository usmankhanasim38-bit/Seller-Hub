import React, { useState, useEffect, useCallback } from "react";
import { Col, List, Typography, Flex, Skeleton, Row, Card } from "antd";
import { ShoppingOutlined, UserOutlined } from "@ant-design/icons";
import styled from "styled-components";

const { Text, Title } = Typography;

// Styled Components remain the same as before...

const SkeletonCard = styled(Card)`
  .ant-skeleton-title {
    margin-top: 0 !important;
  }
`;

const SkeletonCardTitle = styled.div`
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SkeletonOrderItem = styled.div`
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  margin-bottom: 12px;
`;

const ScrollableContent = styled.div`
  height: 600px;
  overflow-y: auto;
  padding: 16px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  &::-webkit-scrollbar-thumb {
    background: #888;
    border-radius: 3px;
  }
`;

const LoadingSkeleton = () => {
  // Create array of 3 items for skeleton cards
  const skeletonCards = Array(1).fill(null);
  // Create array of 4 items for skeleton list items in each card
  const skeletonItems = Array(3).fill(null);

  return (
    <>
      {skeletonCards.map((_, index) => (
        <Col xs={24} md={24} lg={24} key={`skeleton-card-${index}`}>
          <SkeletonCard>
            <SkeletonCardTitle>
              <Skeleton.Avatar size="small" active />
              <Skeleton.Input style={{ width: 120 }} size="small" active />
              <Skeleton.Button
                size="small"
                style={{ marginLeft: "auto" }}
                active
              />
            </SkeletonCardTitle>
            <ScrollableContent>
              {skeletonItems.map((_, itemIndex) => (
                <SkeletonOrderItem key={`skeleton-item-${itemIndex}`}>
                  <Flex vertical gap={12}>
                    <Flex justify="space-between" align="start">
                      <Flex vertical gap={8}>
                        <Skeleton.Input
                          style={{ width: 120 }}
                          size="small"
                          active
                        />
                        <Skeleton.Input
                          style={{ width: 80 }}
                          size="small"
                          active
                        />
                      </Flex>
                      <Skeleton.Button size="small" active />
                    </Flex>
                  </Flex>
                </SkeletonOrderItem>
              ))}
            </ScrollableContent>
          </SkeletonCard>
        </Col>
      ))}
    </>
  );
};

export default LoadingSkeleton;
