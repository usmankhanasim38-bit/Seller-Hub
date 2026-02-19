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

  .ant-select-selector {
    background-color: #F5F5F5 !important;
    border: 1px solid #E6E8EC !important;
    border-radius: 6px !important;
  }

  .ant-select-dropdown {
    background-color: white !important;
  }

  .ant-select-item {
    background-color: white !important;
  }

  .ant-select-item-option-selected {
    background-color: #f5f5f5 !important;
  }

  .ant-select-item-option-active {
    background-color: #fafafa !important;
  }

  .ant-btn-primary {
    font-size: 16px !important;
  }

  /* RTL Support */
  [dir="rtl"] .ant-form-item-label {
    text-align: right;
  }

  [dir="rtl"] .ant-card-head-title {
    text-align: right;
  }

  [dir="rtl"] .ant-select-selector {
    text-align: right;
  }

  [dir="rtl"] input,
  [dir="rtl"] textarea {
    text-align: right;
  }

  [dir="rtl"] .ant-upload-drag {
    text-align: center;
  }
`;
