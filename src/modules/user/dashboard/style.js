import styled from "styled-components";
import { Button } from "antd";

export const Wrapper = styled.div`
  .ant-select .ant-select-selection-placeholder {
    color: #737373 !important;
  }

  .analytics-card {
    .icon {
      display: flex;
      width: 50px;
      height: 50px;
      border-radius: 7px;
      align-items: center;
      justify-content: center;
    }
    .sub-title {
      font-size: 14px;
      font-weight: 600;
      color: #666f66;
    }
    h3 {
      font-size: 25px;
      font-weight: 700;
    }
  }

  .all-orders-table {
    .ant-table-wrapper .ant-table-thead > tr > th,
    .ant-table-wrapper .ant-table-thead > tr > td {
      padding: 0;
    }
    .ant-table-wrapper .ant-table-tbody > tr > th,
    .ant-table-wrapper .ant-table-tbody > tr > td {
      border-bottom: 10px solid #eff3f6;
    }
    .ant-table-wrapper .ant-table-tbody > tr:last-child > th,
    .ant-table-wrapper .ant-table-tbody > tr:last-child > td {
      border-bottom: none !important;
    }
  }

  .ant-card .ant-card-body {
    padding: 0px !important;
  }

  .ant-table-bordered .ant-table-container {
    border-radius: 0 !important;
  }

  .ant-table-bordered .ant-table-container table > thead > tr > th,
  .ant-table-bordered .ant-table-container table > tbody > tr > td {
    border-radius: 0 !important;
  }

  .ant-table-wrapper:not(.ant-table-bordered) .ant-table {
    border-radius: 0 0 8px 8px !important;
  }

  .ant-table-tbody > tr:last-child > th:first-child,
  .ant-table-tbody > tr:last-child > td:first-child {
    border-bottom-left-radius: 8px !important;
  }

  .ant-table-tbody > tr:last-child > th:last-child,
  .ant-table-tbody > tr:last-child > td:last-child {
    border-bottom-right-radius: 8px !important;
  }

  .ant-table-tbody > tr:last-child > th,
  .ant-table-tbody > tr:last-child > td {
    border-bottom: none !important;
  }

  .ant-table-thead > tr > th,
  .ant-table-tbody > tr > td {
    padding: 18.5px !important;
  }
  
  .ant-table-thead > tr > th.product-name-column,
  .ant-table-tbody > tr > td.product-name-column {
    padding-bottom: 0px !important;
  }

  /* Override Ant Design's lg breakpoint (992px) and shift it to 1258px */
  @media (min-width: 992px) and (max-width: 1257px) {
    /* Keep md styles (3 columns for stats) between 992px and 1257px instead of going to lg (6 columns) */
    .stats-row .ant-col-lg-4 {
      flex: 0 0 33.333333% !important;
      max-width: 33.333333% !important;
    }
    
    /* Keep stacked layout for middle and bottom rows between 992px and 1257px */
    .middle-row .ant-col-lg-8,
    .bottom-row .ant-col-lg-12 {
      flex: 0 0 100% !important;
      max-width: 100% !important;
    }
  }

  @media (min-width: 1258px) {
    /* Apply lg layout at 1258px instead of 992px */
    .stats-row .ant-col {
      flex: 0 0 16.666667% !important;
      max-width: 16.666667% !important;
    }
    
    .middle-row .ant-col {
      flex: 0 0 33.333333% !important;
      max-width: 33.333333% !important;
    }
    
    .bottom-row .ant-col {
      flex: 0 0 50% !important;
      max-width: 50% !important;
    }
  }
`;

export const FilterContainer = styled.div`
  margin-block-end: 24px;
  display: flex;
  gap: 16px;
  flex-wrap: wrap;

  .ant-select {
    min-width: 160px;
  }
`;

export const ActionButton = styled(Button)`
  padding: 4px 8px;

  &:not(:last-child) {
    margin-inline-end: 8px;
  }
`;
