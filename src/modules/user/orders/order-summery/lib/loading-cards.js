import React from "react";
import { Col } from "antd";
import { Skeleton } from "antd";
import styled from "styled-components";

const StyledSkeletonWrapper = styled.div`
  padding: 16px;

  .skeleton-card {
    border: 1px solid #f0f0f0;
    border-radius: 8px;
    margin-block-end: 16px;
    overflow: hidden;
  }

  .skeleton-card-header {
    display: flex;
    align-items: center;
    padding: 16px;
    border-bottom: 1px solid #f0f0f0;
    gap: 12px;
  }

  .skeleton-card-content {
    padding: 16px;
  }

  .skeleton-item {
    margin-block-end: 16px;
    padding: 16px;
    border: 1px solid #e8e8e8;
    border-radius: 8px;
  }

  .skeleton-flex {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    flex-wrap: wrap;
  }

  .skeleton-column {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  @media (max-width: 768px) {
    .skeleton-flex {
      flex-direction: column;
    }
  }
`;

const LoadingSkeleton = () => {
  const skeletonCards = Array(1).fill(null);
  const skeletonItems = Array(3).fill(null);

  return (
    <StyledSkeletonWrapper>
      {skeletonCards.map((_, index) => (
        <Col xs={24} key={`skeleton-card-${index}`}>
          <div className="skeleton-card">
            <div className="skeleton-card-header">
              <Skeleton.Node
                active
                style={{ width: 32, height: 32, borderRadius: "50%" }}
              />
              <Skeleton.Node active style={{ width: "30%", height: 20 }} />
              <Skeleton.Node
                active
                style={{ width: 80, height: 24, marginInlineStart: "auto" }}
              />
            </div>
            <div className="skeleton-card-content">
              {skeletonItems.map((_, itemIndex) => (
                <div
                  className="skeleton-item"
                  key={`skeleton-item-${itemIndex}`}
                >
                  <div className="skeleton-flex">
                    <div className="skeleton-column">
                      <Skeleton.Node
                        active
                        style={{ width: "100%", maxWidth: 200, height: 20 }}
                      />
                      <Skeleton.Node active style={{ width: 80, height: 16 }} />
                    </div>
                    <Skeleton.Node active style={{ width: 60, height: 24 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Col>
      ))}
    </StyledSkeletonWrapper>
  );
};

export default LoadingSkeleton;
