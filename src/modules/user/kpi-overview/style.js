import { Card } from "antd";
import styled, { css } from "styled-components";

export const StyledMetricsCard = styled(Card)`
  border-radius: 8px;
  overflow: hidden;
  // height: 160px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  cursor: pointer;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  }

  .ant-card-body {
    padding: 16px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  /* Status-based styling */
  ${({ status }) => {
    switch (status) {
      case "Falling":
        return css`
          border-inline-start: 4px solid #dc3545;
          .status-icon {
            color: #dc3545;
          }
          .change-value {
            color: #dc3545;
          }
        `;
      case "Rising":
        return css`
          border-inline-start: 4px solid #28a745;
          .status-icon {
            color: #28a745;
          }
          .change-value {
            color: #28a745;
          }
        `;
      default:
        return css`
          border-inline-start: 4px solid #6c757d;
          .status-icon {
            color: #6c757d;
          }
          .change-value {
            color: #6c757d;
          }
        `;
    }
  }}

  /* Title styling */
  .metrics-title {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin-block-end: 12px;
    display: block;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Main value styling */
  .metrics-value {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.2;
    margin: 6px 0;
    color: #222;
  }

  /* Sub value styling */
  .metrics-subvalue {
    display: block;
    font-size: 14px;
    color: #666;
    margin: 4px 0;
  }

  /* Change value styling */
  .change-container {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    width: 90px;
    margin-inline-start: auto;
  }

  .change-value {
    font-size: 15px;
    font-weight: 600;
    margin: 2px 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;

    &.positive::before {
      content: "+";
    }

    &.percentage::after {
      content: "%";
      font-size: 0.8em;
      margin-inline-start: 2px;
    }
  }

  /* Status icon */
  .status-icon {
    font-size: 18px;
    margin-inline-start: 8px;
    display: flex;
    align-items: center;
  }

  /* Mini chart container */
  .mini-chart {
    width: 80px;
    height: 35px;
    margin-block-start: 8px;
  }
`;
