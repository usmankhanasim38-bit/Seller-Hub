import React, { useEffect, useState } from "react";

import { Collapse, Tabs } from "antd";

import { useLocation, useNavigate } from "react-router-dom";

import AmazonLoginSp from "./amazon-login-sp";
import AmazonLoginAds from "./amazon-login-adv";
import SallaLogin from "./salla-login";
import ZidLogin from "./zid-login";

const { Panel } = Collapse;

const AddCredentials = ({ userData, setData }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("callback-sp");

  useEffect(() => {
    if (location.pathname.includes("callback-sp")) {
      setActiveTab("callback-sp");
    } else if (location.pathname.includes("callback-ads")) {
      setActiveTab("callback-ads");
    } else if (location.pathname.includes("/callback-salla")) {
      setActiveTab("callback-salla");
    } else if (location.pathname.includes("/callback-zid")) {
      setActiveTab("callback-zid");
    }
  }, [location.pathname]);

  const handleTabChange = (key) => {
    if (key === "callback-sp") {
      navigate("/callback-sp");
    } else if (key === "callback-ads") {
      navigate("/callback-ads");
    } else if (key === "callback-salla") {
      navigate("/callback-salla");
    } else if (key === "callback-zid") {
      navigate("/callback-zid");
    }
    setActiveTab(key);
  };

  const items = [
    // {
    //   key: "settings",
    //   label: "My Profile",
    //   children: <ProfileSettings userData={userData} setData={setData} />,
    // },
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
    {
      key: "callback-zid",
      label: "Zid Credentials",
      children: <ZidLogin userData={userData} />,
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

export default AddCredentials;
