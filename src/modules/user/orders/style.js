import styled from "styled-components";
export const Wrapper = styled.div`
.analytics-card{
        .icon {
            display: flex;
            width: 50px;
            height: 50px;
            border-radius: 7px;
            align-items: center;
            justify-content: center;
        }
        .sub-title{font-size: 15px;}
        h3{
            font-size: 25px;
            font-weight: 700;
        }

        
    .ant-card .ant-card-body {
    padding: 15px !important;
  }
`;

export const DrawerWrapper = styled.div`
  .status-section {
    background: #f8fafc;
    padding: 16px;
    border-radius: 8px;
    margin-bottom: 16px;
    border: 1px solid #e2e8f0;
  }

  .info-card {
    border-radius: 8px;
    margin-bottom: 12px;
    border: 1px solid #e2e8f0;

    .ant-card-body {
      padding: 16px;
    }

    .ant-card-head {
      border-bottom: 1px solid #e2e8f0;
      padding: 0 16px;

      .ant-card-head-title {
        font-size: 16px; /* Increased font size for card titles */
        font-weight: 600;
      }
    }
  }

  .detail-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;

    .label {
      color: #64748b;
      font-size: 13px;
      font-weight: 500;
      margin-right: 8px;
    }

    .value {
      color: #1e293b;
      font-weight: 600;
      font-size: 14px;
    }

    .icon {
      margin-right: 8px;
      color: #64748b;
      font-size: 16px;
    }
  }

  .shipping-address {
    font-size: 14px;
    color: #1e293b;
    font-weight: 500;
    margin-top: 8px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .statistic-card {
    background: #ffffff;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid #e2e8f0;

    .ant-statistic-title {
      color: #64748b;
      font-size: 13px;
      margin-bottom: 4px;
    }

    .ant-statistic-content {
      color: #1e293b;
      font-size: 20px;
      font-weight: 600;
    }
  }

  .status-tag {
    margin-left: auto; /* Push status tag to the end of the title line */
    .ant-tag {
      font-size: 12px;
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 500;
    }
  }
`;
