import { Icon } from "@iconify/react/dist/iconify.js";
import { Avatar, Button, Dropdown, Flex, Image, Menu } from "antd";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AddBTN } from "../../../components/button";
import { ORIGIN, primaryColor, thirdColor } from "../../../config";
import { fakeImage } from "../../../config/fakeData";
import { ProfileView } from "../header/style";
import { FindMenus } from "./menus";
import { Wrapper } from "./style";

export default function Sidebar({
  collapsed,
  user,
  type,
  location,
  setData,
  handleLogout,
  setCollapsed,
  isSmallScreen,
  visible,
  setVisible,
}) {
  const [current, setCurrent] = useState(location?.pathname?.replace("/", ""));
  const { email, name } = user?.user?.user_data;
  const navigate = useNavigate();
  const [openKeys, setOpenKeys] = useState([]);

  useEffect(() => {
    const currentPath = location?.pathname?.replace("/", "");

    if (
      currentPath === "callback-sp" ||
      currentPath === "callback-ads" ||
      currentPath === "callback-salla" ||
      currentPath === "callback-zid"
    ) {
      setCurrent("callback-sp");
    } else {
      setCurrent(currentPath);
    }

    // Set the openKeys based on the menu items and current path
    const menuItems = FindMenus(type);
    const parentKeys = findParentKeys(menuItems, currentPath);
    setOpenKeys(parentKeys);
  }, [location, type]);

  const findParentKeys = (items, currentPath, keys = []) => {
    for (const item of items) {
      if (item.key === currentPath) {
        return keys;
      }
      if (item.children) {
        const foundKeys = findParentKeys(item.children, currentPath, [
          ...keys,
          item.key,
        ]);
        if (foundKeys) {
          return foundKeys;
        }
      }
    }
    return null;
  };

  // Function to find parent keys for the current path
  // const findParentKeys = (items, currentPath) => {
  //   let keys = [];
  //   items.forEach((item) => {
  //     if (item.children) {
  //       item.children.forEach((child) => {
  //         if (child.key === currentPath) {
  //           keys.push(item.key); // Add parent key
  //         }
  //       });
  //     }
  //   });
  //   return keys;
  // };

  const handleOpenChange = (keys) => {
    setOpenKeys(keys);
  };

  return (
    <Wrapper
      className="slideInLeft"
      width={260}
      trigger={null}
      collapsible
      collapsed={collapsed}
      style={
        isSmallScreen
          ? {
              overflow: "auto",
              height: "100vh",
              position: "fixed",
              insetInlineStart: 0,
              top: 0,
              bottom: 0,
              display: isSmallScreen ? (visible ? "block" : "none") : "block",
              zIndex: isSmallScreen ? (visible ? 1054 : 0) : 1000,
            }
          : {}
      }
    >
      <div className="sidebar-view ">
        <Menu
          className="mt-1"
          selectedKeys={[current]}
          openKeys={openKeys}
          onOpenChange={handleOpenChange}
          onClick={(e) => {
            setCurrent(e?.key);
            setVisible(false);
          }}
          theme="light"
          style={{
            position: "relative",
            insetInlineEnd: "0px",
            insetInlineStart: "0px",
            overflow: "hidden",
          }}
          mode="inline"
          items={FindMenus(type)}
        />
      </div>
      <Flex
        justify="space-between"
        align="start"
        gap={10}
        className="mb-5 ms-5"
        style={{ position: "absolute", bottom: 0 }}
      >
        <div>
          {user?.user?.user_data?.photo ? (
            <Avatar
              size={isSmallScreen ? 38 : 44}
              src={user?.user?.user_data?.photo ? ORIGIN + user?.user?.user_data?.photo : undefined}
            />
          ) : (
            <Avatar
              style={{
                backgroundColor: "#073b4c",
                verticalAlign: "middle",
                fontSize: isSmallScreen ? "16px" : "18px",
              }}
              size={isSmallScreen ? "default" : "large"}
            >
              {user?.user?.user_data?.name?.charAt(0).toUpperCase()}
            </Avatar>
          )}
        </div>
        <div>
          <h4 style={{ fontWeight: "700" }}>{user?.user?.user_data?.name}</h4>
          <p>{user?.user?.user_data?.email}</p>
        </div>
      </Flex>
    </Wrapper>
  );
}
