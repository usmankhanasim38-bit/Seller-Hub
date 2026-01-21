import { Button } from "antd";
import styled from "styled-components";

export const FilterContainer = styled.div`
  //   margin-bottom: 24px;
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
