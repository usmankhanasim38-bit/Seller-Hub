import styled from "styled-components";


export const Wrapper = styled.div`
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  
  .ant-select .ant-select-selection-placeholder {
    color: #737373 !important;
  }

  /* Stat cards styling */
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

  /* Table cell padding - exclude measurement rows */
  .ant-table-wrapper .ant-table-tbody > tr:not(.ant-table-measure-row) > td {
    padding-top: 27px !important;
    padding-bottom: 27px !important;
  }

  /* Remove padding from card body for table card */
  .ant-card .ant-card-body {
    padding: 0 !important;
  }

  /* Pagination margin - RTL aware */
  .ant-pagination {
    margin-inline-end: 20px !important;
  }
`;
