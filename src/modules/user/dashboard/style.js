import styled from "styled-components";
import { Button } from "antd";

export const Wrapper = styled.div`
 w
  
  .ant-table-thead > tr > th.product-name-column,
  .ant-table-tbody > tr > td.product-name-column {
    padding-bottom: 0px !important;
  }`;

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
