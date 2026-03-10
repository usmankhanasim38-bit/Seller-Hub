import styled from "styled-components";

export const Wrapper = styled.div`
  /* Upload drag and drop styling */
  .ant-upload-drag {
    border-radius: 8px;
    border: 2px dashed #d9d9d9;
    transition: all 0.3s ease;

    &:hover {
      border-color: #1890ff;
    }
  }

  /* Card styling */
  .ant-card {
    border-radius: 8px;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
    margin-bottom: 16px;

    .ant-card-head {
      border-bottom: 1px solid #f0f0f0;
    }
  }

  /* Steps styling */
  .ant-steps {
    .ant-steps-item {
      cursor: pointer;

      &.ant-steps-item-process {
        .ant-steps-item-icon {
          background: #1890ff;
          border-color: #1890ff;
        }

        .ant-steps-item-title {
          color: #1890ff;
          font-weight: 600;
        }
      }

      &.ant-steps-item-finish {
        .ant-steps-item-icon {
          background: #52c41a;
          border-color: #52c41a;
        }

        .ant-steps-item-title {
          color: #52c41a;
        }

        .ant-steps-item-tail::after {
          background-color: #52c41a;
        }
      }

      &.ant-steps-item-wait {
        cursor: not-allowed;

        .ant-steps-item-icon {
          background: #fff;
          border-color: #d9d9d9;
        }

        .ant-steps-item-title {
          color: #8c8c8c;
        }
      }
    }

    .ant-steps-item-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      transition: all 0.3s ease;

      .iconify {
        font-size: 24px;
      }
    }

    .ant-steps-item-title {
      font-size: 16px;
      line-height: 1.5;
    }

    .ant-steps-item-description {
      font-size: 13px;
      color: #8c8c8c;
    }
  }

  /* Table styling */
  .ant-table {
    font-size: 14px;

    .ant-table-thead > tr > th {
      background: #fafafa;
      font-weight: 600;
      color: #262626;
    }

    .ant-table-tbody > tr:hover > td {
      background: #f5f5f5;
    }
  }

  /* Upload icon styling */
  .ant-upload-drag-icon {
    margin-bottom: 12px;
  }

  /* Statistics card styling */
  .ant-statistic {
    .ant-statistic-title {
      font-size: 14px;
      color: #8c8c8c;
      margin-bottom: 8px;
    }

    .ant-statistic-content {
      font-size: 24px;
      font-weight: 600;
      color: #262626;
    }
  }

  /* Form styling */
  .ant-form-item {
    margin-bottom: 16px;

    .ant-form-item-label > label {
      font-weight: 500;
      color: #262626;
    }
  }

  /* Select styling */
  .ant-select {
    .ant-select-selector {
      border-radius: 6px;
      transition: all 0.3s ease;

      &:hover {
        border-color: #1890ff;
      }
    }
  }

  /* Button styling */
  .ant-btn {
    border-radius: 6px;
    font-weight: 500;
    transition: all 0.3s ease;

    &.ant-btn-lg {
      height: 44px;
      padding: 0 24px;
      font-size: 16px;
    }

    &.ant-btn-primary {
      box-shadow: 0 2px 4px rgba(31, 58, 79, 0.2);

      &:hover:not(:disabled) {
        background: #172d3f !important;
        border-color: #172d3f !important;
        box-shadow: 0 4px 8px rgba(31, 58, 79, 0.3);
      }
    }
  }

  /* Alert styling */
  .ant-alert {
    border-radius: 6px;
    border: none;

    &.ant-alert-success {
      background: #f6ffed;
    }

    &.ant-alert-info {
      background: #e6f7ff;
    }

    &.ant-alert-warning {
      background: #fffbe6;
    }

    &.ant-alert-error {
      background: #fff2f0;
    }
  }

  /* Tag styling */
  .ant-tag {
    border-radius: 4px;
    padding: 2px 10px;
    font-size: 13px;
    border: none;
  }

  /* Collapse styling */
  .ant-collapse {
    border: none;
    background: transparent;

    .ant-collapse-item {
      border: 1px solid #f0f0f0;
      border-radius: 8px;
      margin-bottom: 16px;
      overflow: hidden;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .ant-collapse-header {
      background: #fafafa;
      font-weight: 500;
      padding: 16px;
    }

    .ant-collapse-content {
      border-top: 1px solid #f0f0f0;
    }
  }

  /* Descriptions styling */
  .ant-descriptions {
    .ant-descriptions-item-label {
      font-weight: 500;
      color: #595959;
    }
  }

  /* Responsive styling */
  @media (max-width: 768px) {
    .ant-steps {
      .ant-steps-item-icon {
        width: 40px;
        height: 40px;

        .iconify {
          font-size: 20px;
        }
      }

      .ant-steps-item-title {
        font-size: 14px;
      }

      .ant-steps-item-description {
        display: none;
      }
    }

    .ant-card {
      .ant-card-body {
        padding: 16px;
      }
    }

    .ant-statistic-content {
      font-size: 20px !important;
    }
  }

  /* Smooth transitions */
  * {
    transition: all 0.2s ease;
  }
`;
