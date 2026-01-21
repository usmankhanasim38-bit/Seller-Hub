import styled from "styled-components";
import { Button } from "antd";

export const Wrapper = styled.div`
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
  }

  .ant-card .ant-card-body {
    padding: 12px !important;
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
