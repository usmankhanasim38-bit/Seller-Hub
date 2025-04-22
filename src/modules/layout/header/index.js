import {
  Breadcrumb,
  Layout,
  Menu,
  Avatar,
  Button,
  Dropdown,
  Space,
  Input,
  Flex,
  Select,
  message,
} from "antd";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  DefaultAdminPage,
  DefaultUserPage,
  FormatUserName,
  ORIGIN,
  thirdColor,
  Types,
} from "../../../config";
import { BackToAdminWrapper, MenuView, SearchDesign } from "./style";
import { Icon } from "@iconify/react/dist/iconify.js";
import { primaryColor } from "../../../config";
import { SearchOutlined } from "@ant-design/icons";
import { fakeImage } from "../../../config/fakeData";
import { AddBTN } from "../../../components/button";
import { ProfileView } from "../header/style";
import { MakeApiCall } from "../../../apis";
const { Header } = Layout;
const findRoutes = {
  admin: DefaultAdminPage,
  user: DefaultUserPage,
};

const { Search } = Input;

const MarketPlaceImage = {
  "Amazon.com": "/assets/amz.png",
  "Amazon.co.uk": "/assets/amz.png",
  "Amazon.ca": "/assets/amz.png",
  "Amazon.sa": "/assets/amz.png",
  "Walmart.com":
    "https://www.pngall.com/wp-content/uploads/12/Walmart-Logo-PNG-Image.png",
};

export default function HeaderView({
  user,
  setData,
  location,
  collapsed,
  setCollapsed,
  handleLogout,
  visible,
  setVisible,
  handleCollapsed,
  isSmallScreen,
}) {
  const navigate = useNavigate();
  const { email, name } = user?.user?.user_data;

  const [selectedMarketPlaceId, setSelectedMarketPlaceId] = useState(
    user?.marketplace_id || null
  );
  const [marketPlaceListLoading, setMarketPlaceListLoading] = useState(false);
  const [marketPlaceList, setMarketPlacelist] = useState([]);
  const [selectSellerType, setSelectSellerType] = useState(
    user?.seller_type || null
  );
  const [selectedSource, setSelecteSource] = useState(
    "Amazon" || user?.source || null
  );

  const [sourceListLoading, setSourceListLoading] = useState(false);
  const [sourceList, setSourceList] = useState([]);

  const menu = (
    <MenuView>
      <Menu className="custom-dropdown-menu">
        <div className="profile-header">
          {user?.user?.user_data?.photo ? (
            <Avatar size={64} src={ORIGIN + user?.user?.user_data?.photo} />
          ) : (
            <Avatar
              style={{
                backgroundColor: "#073b4c",
                verticalAlign: "middle",
                fontSize: "18px",
              }}
              size="large"
            >
              {user?.user?.user_data?.name?.charAt(0).toUpperCase()}
            </Avatar>
          )}
          <div className="profile-info">
            <h4 style={{ fontWeight: "700" }}>{user?.user?.user_data?.name}</h4>
            <p>{user?.user?.user_data?.email}</p>
          </div>
        </div>
        <Menu.Divider />
        {user?.loginType === "user" && (
          <>
            <Menu.Item className="py-3 ps-5 fw-semibold">
              <Link to="/settings" key="profile">
                My Profile
              </Link>
            </Menu.Item>

            <Menu.Item className="py-3 ps-5 fw-semibold">
              <Link to="/settings" key="settings">
                Account Settings
              </Link>
            </Menu.Item>

            <Menu.Divider />
          </>
        )}

        <Menu.Item key="signout">
          <Button
            type="text"
            onClick={handleLogout}
            style={{ background: "#000", color: "#fff", height: "40px" }}
            block
          >
            Sign Out
          </Button>
        </Menu.Item>
      </Menu>
    </MenuView>
  );

  useEffect(() => {
    if (user?.loginType === "user") {
      // getMarketPlaceList();
      getSourceList();
    }
  }, [user?.loginType]);

  const getMarketPlaceList = async () => {
    setMarketPlaceListLoading(true);
    const response = await MakeApiCall(
      `marketplaces/get-marketplace-by-credential`,
      "get",
      null,
      true,
      {},
      user?.user?.auth_token
    );

    if (response.status === true) {
      const data = response?.data?.marketplace_list.map((item) => {
        return {
          label: (
            <div style={{ display: "flex", alignItems: "center" }}>
              <img
                src={MarketPlaceImage[item.sales_channel]}
                alt="Amazon"
                style={{ width: 20, height: 20, marginRight: 8 }}
              />
              {item.sales_channel}
            </div>
          ),
          value: item.marketplace_id,
        };
      });

      if (data?.length > 0) {
        const obj = {
          ...user,
          // marketplace_id: data[0].value,
          currency_sign: response?.data?.currency_symbols?.[data[0].value],
        };
        setSelectedMarketPlaceId(data[0].value);
        setData(obj);
      }

      setMarketPlacelist(data);
      setMarketPlaceListLoading(false);
    } else {
      setMarketPlaceListLoading(false);
      message.error(response.message);
    }
  };

  const getSourceList = async () => {
    setSourceListLoading(true);
    const response = await MakeApiCall(
      // `marketplaces/get-marketplace-by-credential`,
      `marketplaces/get-source-list`,
      "get",
      null,
      true,
      {},
      user?.user?.auth_token
    );

    if (response.status === true) {
      const data = response?.data?.source_list.map((item) => {
        return {
          label: (
            <div style={{ display: "flex", alignItems: "center" }}>
              <img
                src={"https://api.sellerhub.loops.sa/" + item?.logo}
                alt="Amazon"
                style={{ width: 20, height: 20, marginRight: 8 }}
              />
              {item.source}
            </div>
          ),
          value: item.source.charAt(0).toLowerCase() + item.source.slice(1),
        };
      });

      if (data?.length > 0) {
        const obj = {
          ...user,
          source: user?.source || data[0].value,
          // source: data[0].value,
          // marketplace_id: data[0].value,
          // currency_sign: response?.data?.currency_symbols?.[data[0].value],
          // currency_sign: "﷼",
          currency_sign: "﷼",
        };
        setSelecteSource(data[0].value);
        setData(obj);
      }

      setSourceList(data);
      setSourceListLoading(false);
    } else {
      setSourceListLoading(false);
      message.error(response.message);
    }
  };

  return (
    <Header
      className="slideInDown"
      style={{
        padding: "padding: 0px 15px 0px 0px",
        background: "rgb(255 255 255)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        paddingRight: "15px",
        marginTop: "0px",
        borderRadius: "0px",
        marginRight: "0px",
        position: "sticky",
        top: 0,
        zIndex: 9,
        transition: "box-shadow .25s ease-in,background-color .25s ease-in",
        backdropFilter: "saturate(87%) blur(20px)",
        // borderBottom: `1px dashed #bec8d0`,
        minHeight: "75px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "80px",
        }}
      >
        <div className="d-flex align-items-cente">
          <div
            style={{
              // position: "absolute",
              right: collapsed ? "23px" : "-15px",
              background: "#1c1c1c ",
              margin: "auto",
              height: "40px",
              width: "40px",
              top: collapsed ? "67px" : "21px",
              borderRadius: "8px",
              transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
              border: `1px solid rgb(50 50 50)`,
            }}
            onClick={() => {
              if (isSmallScreen) {
                setCollapsed(false);
                setVisible(!visible);
              } else {
                setCollapsed(!collapsed);
              }
            }}
            className="d-flex align-items-center justify-content-center"
          >
            <Icon icon="ri:align-right" width={23} style={{ color: "#fff" }} />
          </div>

          <div className="">
            <img
              style={{
                marginLeft: "20px",
                height: collapsed ? "35px" : "35px",
              }}
              alt="Logo"
              src={"/assets/loops-logo1.png"}
            />
          </div>
        </div>

        <div className="d-flex align-items-center ">
          {/* <div className="d-flex ms-4">
          <Breadcrumb
            separator={"/"}
            items={[
              {
                title: "Pages",
              },
              ...location?.pathname
                ?.split("/")
                ?.filter((d) => d)
                ?.map((d) => ({
                  title: FormatUserName(d),
                })),
            ]}
          />
        </div> */}
          {/* <SearchDesign>
            <Space.Compact className="cus-search min-w-250px ms-3" size="large">
              <Input
                addonBefore={<SearchOutlined />}
                placeholder="Search here..."
                size="large"
              />
            </Space.Compact>
          </SearchDesign> */}
        </div>
      </div>

      <div className="d-flex align-items-center">
        <div className="d-flex align-items-center ">
          {user?.admin && (
            <div
              className="d-flex align-items-center align-items-stretch mx-1 gap-5px"
              style={{
                height: "70px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Select
                value={user?.seller_type}
                placeholder="Select Seller"
                onChange={(value) => {
                  const obj = { ...user, seller_type: value };
                  setData(obj);
                }}
                options={[
                  { label: "Seller", value: "seller" },
                  { label: "Vendor", value: "vendor" },
                ]}
                style={{ width: 150 }}
                size="large"
              />

              {/* <Select
                mode="multiple"
                placeholder="Select Marketplaces"
                value={user?.marketplace_id}
                onChange={(value) => {
                  const obj = { ...user, marketplace_id: value };
                  setData(obj);
                }}
                options={marketPlaceList}
                loading={marketPlaceListLoading}
                style={{ width: 250 }}
                size="large"
                className="ms-3"
              /> */}

              <Select
                mode="multiple"
                placeholder="Select Source"
                value={user?.source}
                onChange={(value) => {
                  const obj = { ...user, source: value };
                  setData(obj);
                }}
                options={sourceList}
                loading={sourceListLoading}
                style={{ width: 250 }}
                size="large"
                className="ms-3"
              />

              <BackToAdminWrapper
                onClick={() => {
                  setData(user?.admin);
                  navigate(findRoutes?.[user?.admin?.loginType]);
                }}
                className="ms-3"
              >
                <Icon icon="solar:logout-2-outline" width={22}></Icon>
                Back to Admin
              </BackToAdminWrapper>
            </div>
          )}
        </div>
        <div className="ms-3">
          <div style={{ display: "flex" }}>
            <Icon
              icon="solar:settings-outline"
              width={24}
              style={{ color: "#000" }}
            ></Icon>
          </div>
        </div>
        <div className="ms-5 ">
          <div style={{ display: "flex" }}>
            <Icon
              icon="solar:bell-linear"
              width={24}
              style={{ color: "#000" }}
            ></Icon>
          </div>
        </div>

        <div className="ms-5">
          <div
            className={`d-flex align-items-center justify-content-center ${
              !collapsed ? "mt-0" : ""
            }`}
          >
            <Dropdown
              trigger={["hover"]}
              overlay={menu}
              placement="bottomRight"
            >
              <Flex className="" align="center">
                {user?.user?.user_data?.photo ? (
                  <Avatar
                    size={45}
                    src={ORIGIN + user?.user?.user_data?.photo}
                  />
                ) : (
                  <Avatar
                    style={{
                      backgroundColor: "#073b4c",
                      verticalAlign: "middle",
                      fontSize: "18px",
                    }}
                    size="large"
                  >
                    {user?.user?.user_data?.name?.charAt(0).toUpperCase()}
                  </Avatar>
                )}

                {/* <div style={{ fontSize: "17px", fontWeight: "600" }}>
                  Hi, {name}
                </div> */}
              </Flex>
            </Dropdown>
            <div
              style={{
                position: "relative",
                display: !collapsed ? "block" : "none",
              }}
            ></div>
          </div>
        </div>
      </div>
    </Header>
  );
}
