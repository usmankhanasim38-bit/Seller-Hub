import styled from "styled-components";

export const Wrapper = styled.div`
  direction: ${props => props.isRTL ? 'rtl' : 'ltr'};
  
  .ant-select .ant-select-selection-placeholder {
    color: #737373 !important;
  }

  /* Table cell padding */
  .ant-table-wrapper .ant-table-tbody > tr:not(.ant-table-measure-row) > td {
    padding-top: 16px !important;
    padding-bottom: 16px !important;
  }

  /* Card body padding */
  .ant-card .ant-card-body {
  padding: 0px !important;
  }

  /* Pagination margin - RTL aware */
  .ant-pagination {
    margin-inline-end: 20px !important;
  }
`;
