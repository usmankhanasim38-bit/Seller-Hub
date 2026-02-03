import styled from "styled-components";

export const Wrapper = styled.div`
  .custom-checkbox .ant-checkbox-inner {
    border-color: #073b4c;
    width: 18px;
    height: 18px;
  }

  .custom-checkbox .ant-checkbox-checked .ant-checkbox-inner {
    background-color: #073b4c;
    border-color: #073b4c;
  }

  .custom-checkbox .ant-checkbox:hover .ant-checkbox-inner {
    border-color: #073b4c;
  }

  .custom-checkbox .ant-checkbox-checked .ant-checkbox-inner::after {
    left: 25%;
    top: 50%;
    width: 5.5px;
    height: 9.5px;
  }
`;
