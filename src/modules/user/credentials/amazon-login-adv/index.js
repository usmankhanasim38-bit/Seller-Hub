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
  Tooltip,
} from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { AmazonOutlined, UploadOutlined } from "@ant-design/icons";
import { MakeApiCall } from "../../../../apis";
import Table1 from "../../../../components/tables/table1";
import { ConvertParams, PaginationConfig, urlDecode } from "../../../../config";
import dayjs from "dayjs";
import { render } from "@testing-library/react";
import AmazonLoginModal from "../lib/amazon-login";
import AdProfile from "./lib/ad-profile";

const transformMarketplaceData = (data) => {
  return data.map((region) => ({
    label: <span>{region.name}</span>,
    title: region.name,
    options: Object.entries(region.marketplace_list).map(([id, country]) => ({
      label: <span>{country}</span>,
      value: id,
      url: region.url_list[id], // Adding the URL for each marketplace
    })),
  }));
};

const AmazonLoginAds = ({ userData }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const isProduction = process.env.REACT_APP_ENV === 'production';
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

  const [isOpenAdsProfileModal, setIsOpenAdsProfileModal] = useState(false);
  const [modalListData, setModalListData] = useState([]);
  const [modalListDataLoading, setModalListDataLoading] = useState(true);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const advertising_client_id =
    "amzn1.application-oa2-client.f98436a0c5b54fad9be17ad4e5856499";

  // const advertising_client_id_dummy =
  //   "amzn1.application-oa2-client.8691e74bc9eb43959a9f53a2b3198542";

  useEffect(() => {
    getMarketplaceRegionList();
    getUserCredentials({
      page: 1,
      "per-page": perPage,
      credential_type: "Advertising-API",
      marketplace_id: userData?.marketplace_id,
      seller_type: userData?.seller_type,
    });
  }, [userData?.marketplace_id, userData?.seller_type]);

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
    window.onAmazonLoginReady = function () {
      window.amazon.Login.setClientId(advertising_client_id);
    };

    let a = document.createElement("script");
    a.type = "text/javascript";
    a.async = true;
    a.id = "amazon-login-sdk";
    a.src = "https://assets.loginwithamazon.com/sdk/na/login1.js";
    const getRoot = document.getElementById("amazon-root");
    getRoot.appendChild(a);
    return () => {};
  }, []);

  useEffect(() => {
    // if (
    //   location?.pathname === "/callback-ads" &&
    //   window.location.href.includes("app.aalacart.com")
    // ) {
    //   window.location.href = "https://sellerhub.loops.sa/callback-ads";
    //   return;
    // }

    if (location?.search) {
      const { code, marketplace_id, seller_name } = urlDecode(location);

      if (!code) {
        return;
      }

      // localStorage.setItem("adCode", code);
      // history.replace("/callback_ads");
      // message.destroy();
      // message.loading("Loading...", 0);

      const requestBody = {
        ad_code: code,
        marketplace_id: marketplace_id,
        seller_name: seller_name,
      };
      message.destroy();
      message.loading("Loading...");

      window.history.replaceState(null, "", window.location.pathname);
      // message.loading({ content: "Loading...", key: "loading", duration: 5 }); // duration: 0 keeps it visible
      GenerateRefreshToken(requestBody);
    }
  }, [location]);

  const GenerateRefreshToken = async (data) => {
    const response = await MakeApiCall(
      `user-credential/generate-refresh-ad-token`,
      "post",
      data,
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      //   console.log(response);
      console.log("got data", response);
      setModalListData(JSON.parse(response?.data));

      setIsOpenAdsProfileModal(true);
      setModalListDataLoading(false);
      message.destroy();
      message.success(response?.message);
    } else {
      message.destroy();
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

  const columns = [
    {
      title: "#",
      dataIndex: "index",
      key: "index",
      render: (_, __, i) => {
        return <span>{(page - 1) * perPage + 1 + i}</span>;
      },
    },
    {
      title: t('credentials.common.sellerAccountName', 'Seller Account Name'),
      dataIndex: "seller_name",
      key: "seller_name",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: t('credentials.common.credentialType', 'Credential Type'),
      dataIndex: "credential_type",
      key: "credential_type",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: t('credentials.common.marketplace', 'Marketplace'),
      dataIndex: "marketplace",
      key: "marketplace",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: t('credentials.common.marketplaceId', 'Marketplace ID'),
      dataIndex: "marketplace_id",
      key: "marketplace_id",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: t('credentials.common.region', 'Region'),
      dataIndex: "region",
      key: "region",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: t('credentials.common.createdAt', 'Created At'),
      dataIndex: "created_at",
      key: "created_at",
      render: (text) => dayjs.unix(text).format("D MMM YYYY hh:mm A"),
    },
    {
      title: t('credentials.common.updatedAt', 'Updated At'),
      dataIndex: "updated_at",
      key: "updated_at",
      render: (text) => dayjs.unix(text).format("D MMM YYYY hh:mm A"),
    },
  ];

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleAdsCloseModal = () => {
    // if (location.search) {
    //   history.replace("setting/advertising-credential");
    // }
    setIsOpenAdsProfileModal(false);
    setUserCredLoading(true);
    getUserCredentials({
      page: 1,
      "per-page": perPage,
      credential_type: "Advertising-API",
      marketplace_id: userData?.marketplace_id,
      seller_type: userData?.seller_type,
    });
  };

  return (
    <div className="amazon-login-container">
      <Row className="mb-4">
        <Col span={24}>
          <Card
            title={t('credentials.amazonAdvLogin.cardTitle', 'Add New Amazon Seller Account')}
            extra={
              <Tooltip title={isProduction ? t('credentials.common.comingSoon', 'Coming Soon') : ''}>
                <Button
                  type="primary"
                  icon={<AmazonOutlined />}
                  onClick={() => setIsModalVisible(true)}
                  disabled={isProduction || userCredData?.length >= 1}
                >
                  {t('credentials.amazonAdvLogin.loginButton', 'Login with Amazon')}
                </Button>
              </Tooltip>
            }
          >
            <Table1
              columns={columns}
              dataSource={userCredData}
              scroll={{ x: "max-content" }}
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
                    credential_type: "Advertising-API",
                    marketplace_id: userData?.marketplace_id,
                    seller_type: userData?.seller_type,
                  });
                },
              })}
              loading={userCredLoading}
            />
          </Card>
        </Col>
        <div id="amazon-root"></div>
      </Row>

      <AmazonLoginModal
        visible={isModalVisible}
        onClose={handleCancel}
        marketplaceRegionList={marketplaceRegionList}
        marketplaceRegionListLoading={marketplaceRegionListLoading}
        userEmail={userData?.user?.user_data?.email}
        // userData={userData}
        type={"ads"}
      />

      <AdProfile
        loading={modalListDataLoading}
        visible={isOpenAdsProfileModal}
        data={modalListData}
        onClose={handleAdsCloseModal}
        selectedRowKeys={selectedRowKeys}
        setSelectedRowKeys={setSelectedRowKeys}
        userData={userData}
      />
    </div>
  );
};

export default AmazonLoginAds;
