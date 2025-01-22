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
import AmazonLogin from "./amazon-login";

const { Panel } = Collapse;

const Settings = ({ userData, setData }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("settings");

  // Update active tab based on URL path
  useEffect(() => {
    if (location.pathname.includes("callback-sp")) {
      setActiveTab("callback-sp");
    } else {
      setActiveTab("settings");
    }
  }, [location.pathname]);

  // Handle tab change
  const handleTabChange = (key) => {
    if (key === "callback-sp") {
      navigate("/callback-sp");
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
      label: "Login with Amazon",
      children: <AmazonLogin userData={userData} />,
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
