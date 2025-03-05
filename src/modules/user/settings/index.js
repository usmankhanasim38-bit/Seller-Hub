import React, { useEffect, useState } from "react";

import {
  Collapse,
  Form,
  Input,
  Button,
  Upload,
  message,
  Row,
  Col,
  Card,
  Avatar,
  Space,
  Divider,
  Tabs,
} from "antd";

import { UserOutlined, LoadingOutlined, PlusOutlined } from "@ant-design/icons";

import { Wrapper } from "./style";
import { useLocation, useNavigate } from "react-router-dom";
import ProfileSettings from "./my-profile";
import AmazonLoginSp from "./amazon-login-sp";
import AmazonLoginAds from "./amazon-login-adv";
import SallaLogin from "./salla-login";

const { Panel } = Collapse;

const Settings = ({ userData, setData }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("settings");

  // Update active tab based on URL path
  useEffect(() => {
    if (location.pathname.includes("callback-sp")) {
      setActiveTab("callback-sp");
    } else if (location.pathname.includes("callback-ads")) {
      setActiveTab("callback-ads");
    } else if (location.pathname.includes("/callback-salla")) {
      navigate("/callback-salla");
    } else {
      setActiveTab("settings");
    }
  }, [location.pathname]);

  // Handle tab change
  const handleTabChange = (key) => {
    if (key === "callback-sp") {
      navigate("/callback-sp");
    } else if (key === "callback-ads") {
      navigate("/callback-ads");
    } else if (key === "callback-salla") {
      navigate("/callback-salla");
    } else {
      navigate("/settings");
    }
    setActiveTab(key);
  };

  const items = [
    {
      key: "settings",
      label: "My Profile",
      children: <ProfileSettings userData={userData} setData={setData} />,
    },
    {
      key: "callback-sp",
      label: "Amazon SP API Credentials",
      children: <AmazonLoginSp userData={userData} />,
    },
    {
      key: "callback-ads",
      label: "Amazon Advertise Credentials",
      children: <AmazonLoginAds userData={userData} />,
    },
    {
      key: "callback-salla",
      label: "Salla Credentials",
      children: <SallaLogin userData={userData} />,
    },
  ];

  return (
    <div className="settings-container">
      <Tabs
        activeKey={activeTab}
        onChange={handleTabChange}
        items={items}
        type="card"
        className="mb-6"
      />
    </div>
  );
};

export default Settings;
