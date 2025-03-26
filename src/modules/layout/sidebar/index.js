import { Icon } from "@iconify/react/dist/iconify.js";
import { Button, Dropdown, Image, Menu } from "antd";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AddBTN } from "../../../components/button";
import { primaryColor, thirdColor } from "../../../config";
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

  const menu = (
    <Menu>
      <Menu.Item key="6">
        <div className="menu-item">
          <div className="menu-content d-flex align-items-center">
            <div className="symbol symbol-50px me-2">
              <img style={{ width: "50px" }} alt="Logo" src={fakeImage} />
            </div>

            <div className="d-grid ">
              <div className="NameFooter fw-bold d-flex align-items-center fs-5">
                {name}
              </div>
              <span className="EmailFooter fw-semibold text-muted text-hover-primary fs-7">
                {email}
              </span>
            </div>
          </div>
        </div>
      </Menu.Item>
      <Menu.Divider />

      <Menu.Item key="4">
        <AddBTN
          onClick={handleLogout}
          style={{ height: "38px", width: "100%", marginTop: "4px" }}
          size="small"
          type="primary"
        >
          Sign Out
        </AddBTN>
      </Menu.Item>
    </Menu>
  );

  return (
    <Wrapper
      className="slideInLeft"
      width={260}
      trigger={null}
      collapsible
      collapsed={collapsed}
    >
      {/* <div
        style={{
          position: "absolute",
          right: collapsed ? "23px" : "-10px",
          background: "#FFF",
          margin: "auto",
          height: "30px",
          width: "30px",
          top: collapsed ? "67px" : "21px",
          borderRadius: "30px",
          transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
          border: `1px solid ${thirdColor}`,
        }}
        onClick={() => {
          setCollapsed(!collapsed);
        }}
        className="d-flex align-items-center justify-content-center"
      >
        <Icon
          icon="weui:arrow-filled"
          width={14}
          style={{ color: primaryColor }}
        />
      </div> */}
      {/* <div className="demo-logo-vertical  ">
        
        {collapsed ? (
          <img
            style={{ height: collapsed ? "45px" : "45px" }}
            alt="Logo"
            src={"/assets/loops-icon.png"}
          />
        ) : (
          <>
            <img
              style={{
                marginLeft: "10px",
                height: collapsed ? "35px" : "35px",
              }}
              alt="Logo"
              src={"/assets/loops-logo1.png"}
            />
          </>
        )}
      </div> */}
      {/* <div className="mt-7 mb-5" style={{ padding: "0px 20px" }}>
        <div
          style={{
            fontSize: "16px",
            fontWeight: "700",
            color: "#000",
            textTransform: "uppercase",
          }}
        >
          {type === "admin" ? "Admin" : "Main Menu"}
        </div>
        <div className="app-sidebar-separator"></div>
      </div> */}
      <div
        className="sidebar-view "
        // style={{ marginTop: collapsed ? "65px" : 0 }}
      >
        <Menu
          className="mt-1"
          selectedKeys={[current]}
          openKeys={openKeys}
          onOpenChange={handleOpenChange}
          onClick={(e) => setCurrent(e.key)}
          theme="light"
          style={{
            position: "relative",
            right: "0px",
            left: "0px",
            overflow: "hidden",
          }}
          mode="inline"
          items={FindMenus(type)}
        />
      </div>
      {/* <div
        className={`d-flex align-items-center justify-content-center ${
          !collapsed ? "mt-10" : ""
        }`}
      >
        <Image className="me-3" src={fakeImage} width={60} />
        <div
          style={{
            position: "relative",
            display: !collapsed ? "block" : "none",
          }}
        >
          <div
            className="d-flex align-items-center"
            style={{
              background: thirdColor,
              padding: "10px 30px 10px 15px",
              borderRadius: "10px",
            }}
          >
            <Button size="large" type="text" style={{ padding: 0 }}>
              <ProfileView
                className="d-grid"
                style={{ lineHeight: "18px", justifyItems: "start" }}
              >
                <div className="EmailFooter">Welcome back,</div>
                <div className="NameFooter">{name}</div>
              </ProfileView>
            </Button>
          </div>

          <div
            style={{
              position: "absolute",
              right: "-10px",
              background: primaryColor,
              margin: "auto",
              height: "23px",
              width: "23px",
              top: "10px",
              borderRadius: "30px",
              border: "3px solid white",
            }}
            className="d-flex align-items-center justify-content-center"
          >
            <Dropdown trigger={["click"]} overlay={menu} placement="rightTop">
              <Icon
                icon="weui:arrow-filled"
                width={10}
                style={{ color: "#FFF" }}
              />
            </Dropdown>
          </div>
        </div>
      </div> */}
    </Wrapper>
  );
}
