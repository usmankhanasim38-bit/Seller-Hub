import styled from "styled-components";

export const StyledWrapper = styled.div`
  .shipment-card {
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
  }

  .order-item {
    border: 1px solid #f0f0f0;
    padding: 10px;
    border-radius: 10px;
    margin-block-end: 12px;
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
      margin-block-end: 0;
    }
  }

  .order-content {
    padding-inline: 16px;
    width: 100%;
    position: relative;
  }

  .info-row {
    color: #666;
    font-size: 14px;
  }

  .status-badge {
    .ant-badge-count {
      font-weight: normal;
      font-size: 14px;
      padding: 0 8px;
      border-radius: 4px;
      box-shadow: none;
    }
  }

  .card-title {
    display: flex;
    align-items: center;
    gap: 12px;

    .title-icon {
      font-size: 20px;
    }

    .title-text {
      font-size: 16px;
      font-weight: 600;
      margin: 0;
    }
  }

  .status-tag {
    border-radius: 4px;
    padding: 4px 8px;
    margin: 0;
    border: none;
  }

  .scrollable-content {
    height: 475px;
    overflow-y: auto;
    padding: 16px;
    margin-block-end: 16px;
  }

  .spinner-container {
    padding: 22px;
    display: flex;
    justify-content: center;
  }

  .end-message {
    text-align: center;
    padding: 12px;
    color: #666;
    font-size: 14px;
    position: absolute;
    bottom: 0;
    inset-inline-start: 20%;
    inset-inline-end: 20%;
  }
`;
