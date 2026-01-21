import Sider from "antd/es/layout/Sider";
import styled from "styled-components";
import { secondaryColor, thirdColor } from "../../../config";

export const Wrapper = styled(Sider)`
  margin-inline-end: 0px;
  // margin: 15px 0px 15px 15px;
  // border-radius: 18px;
  background: #fbfbfb !important;
  // box-shadow: rgba(100, 100, 111, 0.2) 0px 7px 29px 0px;
  // border-right:1px dashed #bec8d0;
  overflow-y: auto;

  .sidebar-view {
    overflow: auto;
    overflow-x: hidden;
    min-height: 300px;
    height: calc(100vh - 220px);
    scrollbar-width: none; /* Hide scrollbar in modern browsers */
    -ms-overflow-style: none; /* for Internet Explorer, Edge */
  }

  .sidebar-view::-webkit-scrollbar {
    display: none; /* Hide scrollbar in Webkit browsers */
  }
  .sidebar-view:hover {
    scrollbar-width: auto; /* Show scrollbar on hover */
  }
  .sidebar-view:hover::-webkit-scrollbar {
    display: block;
    width: 5px;
    background: #eee; /* Show scrollbar on hover */

    border-radius: 10px;
  }
  .sidebar-view:hover::-webkit-scrollbar-thumb {
    background: #1971c2;
    border-radius: 10px; /* Change thumb color and border */
  }

  .ant-menu {
    padding: 0 0px;
  }
  .ant-menu-item {
    padding-inline-start: 10px !important;
  }
  .ant-menu-light .ant-menu-item-selected,
  .ant-menu-light > .ant-menu .ant-menu-item-selected {
    background-color: #ebeff2;
    min-height: 45px;
    border-inline-start: 2px solid #073b4c;
  }
  .ant-menu-item .ant-menu-title-content {
    margin-inline-start: 0 !important;
  }
  .ant-menu-item .ant-menu-title-content a {
    color: #073b4c !important;
  }
  .app-sidebar-separator {
    border-bottom: 1px dashed #bec8d0;
    margin: 0.75rem 0;
  }
  .ant-menu-item .ant-menu-title-content a {
    color: #1c1c1c !important;
    font-size: 16px;
    font-weight: 600;
  }
  .ant-menu-light .ant-menu-item-selected .ant-menu-title-content a {
    color: #073b4c !important;
  }

  .ant-menu-item
    .ant-menu-item-active
    .ant-menu-item-selected
    .ant-tooltip-open {
    .ant-menu-light .ant-menu-item-selected .ant-menu-title-content a {
      background-color: #ebeff2 !important;
      color: #073b4c !important;
    }
  }

  .ant-menu-item-selected .ant-menu-item-icon svg {
    color: #073b4c !important;
  }
  .ant-menu-item {
    padding-inline-start: 10px !important;
    min-height: 45px;
  }
  .ant-menu-inline .ant-menu-item,
  .ant-menu-vertical .ant-menu-item,
  .ant-menu-inline .ant-menu-submenu-title,
  .ant-menu-vertical .ant-menu-submenu-title {
    margin-inline: 0px;
    margin-block: 6px;
  }
  .ant-menu-inline .ant-menu-item,
  .ant-menu-vertical .ant-menu-item,
  .ant-menu-inline .ant-menu-submenu-title,
  .ant-menu-vertical .ant-menu-submenu-title {
    width: calc(100% - 0px);
  }
  .ant-menu .ant-menu-item {
    border-radius: 0px;
    padding-inline-start: 14px !important;
    font-size: 16px;
    font-weight: 600;
  }

  .ant-menu .ant-menu-submenu,
  .ant-menu .ant-menu-submenu-title {
    border-radius: 0px;
    padding-inline-start: 7px !important;
    font-size: 16px;
    font-weight: 600;
  }

  .ant-menu-inline .ant-menu-sub.ant-menu-inline {
    padding-inline-start: 50px !important;

    .ant-menu-item .ant-menu-title-content a {
      color: #1c1c1c !important;
      font-size: 14px;
      font-weight: 500;
      padding-inline-start: 5px !important;
    }
  }

  .ant-menu-inline.ant-menu-root
    .ant-menu-submenu-title
    > .ant-menu-title-content {
    margin: 0 !important;
  }
`;
