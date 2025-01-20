import React, { useState, useEffect } from "react";
import {
  Tabs,
  Table,
  Button,
  Modal,
  Card,
  Row,
  Col,
  Form,
  Input,
  message,
} from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import { AmazonOutlined, UploadOutlined } from "@ant-design/icons";
import { MakeApiCall } from "../../../../apis";
import AmazonLoginModal from "./lib/amazon-login";
import Table1 from "../../../../components/tables/table1";
import { ConvertParams, PaginationConfig, urlDecode } from "../../../../config";

const transformMarketplaceData = (data) => {
  return data.map((region) => ({
    label: <span>{region.name}</span>,
    title: region.name,
    options: Object.entries(region.marketplace_list).map(([id, country]) => ({
      label: <span>{country}</span>,
      value: id,
    })),
  }));
};

const AmazonLogin = ({ userData }) => {
  const location = useLocation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [marketplaceRegionListLoading, setMarketplaceRegionListLoading] =
    useState(false);
  const [marketplaceRegionList, setMarketplaceRegionList] = useState([]);

  const [refreshTokenLoading, setRefreshTokenLoading] = useState(false);
  const [userCredLoading, setUserCredLoading] = useState(false);
  const [userCredData, setUserCredData] = useState([]);

  useEffect(() => {
    getMarketplaceRegionList();
    getUserCredentials();
    getUserCredentials({
      page: page,
      "per-page": perPage,
      credential_type: "SP-API",
    });
  }, []);

  const getMarketplaceRegionList = async () => {
    setMarketplaceRegionListLoading(true);
    const response = await MakeApiCall(
      `marketplaces/get-marketplace-by-region`,
      "get",
      {},
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      const transformedData = transformMarketplaceData(response?.data);

      setMarketplaceRegionList(transformedData);
    } else {
      message.error(response?.message);
    }
    setMarketplaceRegionListLoading(false);
  };
  useEffect(() => {
    if (location.pathname.includes("/callback-sp")) {
      if (location?.search) {
        const { selling_partner_id, spapi_oauth_code, state } =
          urlDecode(location);
        console.log("selling_partner_id", selling_partner_id);
        console.log("spapi_oauth_code", spapi_oauth_code);
        console.log("state", state);
        const dataView = {
          spapi_oauth_code: spapi_oauth_code,
          selling_partner_id: selling_partner_id,
          app_id: process.env.REACT_APP_LWA_APPLICATION_ID,
          seller_name: state?.split("!!")?.[1] || "",
          marketplace_id: state?.split("!!")?.[2] || "",
        };
        message.destroy();
        message.loading("Loading...");
        // GenerateRefreshToken(dataView);
      }
    }
  }, [location]);

  const GenerateRefreshToken = async (data) => {
    const response = await MakeApiCall(
      `user-credential/generate-refresh-token`,
      "post",
      data,
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      message.success(response?.message);
    } else {
      message.error(response?.message);
    }
  };

  const getUserCredentials = async (data) => {
    setUserCredLoading(true);

    const response = await MakeApiCall(
      `user-credentials${ConvertParams(data)}`,
      "get",
      {},
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      setUserCredData(response?.data?.list);
    } else {
      message.error(response?.message);
    }
    setUserCredLoading(false);
  };
  // Sample data for the table
  const data = [
    {
      key: "1",
      index: 1,
      seller_name: "Amazon Store US",
      profile_id: "PRF001",
      credential_type: "OAuth 2.0",
      client_id: "CLT123",
      country_code: "US",
      currency_code: "USD",
      time_zone: "UTC-5",
    },
    // Add more sample data as needed
  ];

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      width: 75,
    },
    {
      title: "Seller Account Name",
      dataIndex: "seller_name",
      key: "seller_name",
      width: 175,
    },
    {
      title: "Profile ID",
      dataIndex: "profile_id",
      key: "profile_id",
      width: 100,
    },
    {
      title: "Credential Type",
      dataIndex: "credential_type",
      key: "credential_type",
      width: 150,
    },
    {
      title: "Client ID",
      dataIndex: "client_id",
      key: "client_id",
      width: 100,
    },
    {
      title: "Country Code",
      dataIndex: "country_code",
      key: "country_code",
      width: 125,
    },
    {
      title: "Currency Code",
      dataIndex: "currency_code",
      key: "currency_code",
      width: 125,
    },
    {
      title: "Time Zone",
      dataIndex: "time_zone",
      key: "time_zone",
      width: 100,
    },
  ];

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  return (
    <div className="amazon-login-container">
      <Row className="mb-4">
        <Col span={24}>
          <Card
            title="Add New Amazon Seller Account"
            extra={
              <Button
                type="primary"
                icon={<AmazonOutlined />}
                onClick={() => setIsModalVisible(true)}
              >
                Login with Amazon
              </Button>
            }
          >
            <Table1
              columns={columns}
              dataSource={userCredData}
              scroll={{ x: 1000 }}
              pagination={PaginationConfig({
                perPage,
                page,
                totalPage,
                onChange: (e, f) => {
                  setPerPage(f);
                  setPage(e);
                  getUserCredentials({
                    page: e,
                    "per-page": f,
                    credential_type: "SP-API",
                  });
                },
              })}
              loading={userCredLoading}
            />
          </Card>
        </Col>
      </Row>

      <AmazonLoginModal
        visible={isModalVisible}
        onClose={handleCancel}
        marketplaceRegionList={marketplaceRegionList}
        marketplaceRegionListLoading={marketplaceRegionListLoading}
        userEmail={userData?.user?.user_data?.email}
        // userData={userData}
      />
    </div>
  );
};

export default AmazonLogin;
