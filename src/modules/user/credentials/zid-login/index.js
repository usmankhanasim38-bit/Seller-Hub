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
import AmazonLoginModal from "../lib/amazon-login";
import Table1 from "../../../../components/tables/table1";
import { ConvertParams, PaginationConfig, urlDecode } from "../../../../config";
import dayjs from "dayjs";
import { render } from "@testing-library/react";
import { useTranslation } from "react-i18next";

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

const ZidLogin = ({ userData }) => {
  const { t } = useTranslation();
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
    getUserCredentials({
      page: 1,
      "per-page": perPage,
      credential_type: "Zid-API",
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
  };

  const GenerateRefreshToken = async (data) => {
    const response = await MakeApiCall(
      `zid/generate-refresh-token`,
      "post",
      data,
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      getUserCredentials({
        page: 1,
        "per-page": perPage,
        credential_type: "Zid-API",
        marketplace_id: userData?.marketplace_id,
        seller_type: userData?.seller_type,
      });
      message.destroy();
      message.success(response?.message);
    } else {
      message.destroy();
      message.error(response?.message);
    }
  };

  useEffect(() => {
    if (location.pathname.includes("/callback-zid")) {
      if (location?.search) {
        const { selling_partner_id, code, state } = urlDecode(location);
        // console.log("selling_partner_id", selling_partner_id);
        // localStorage.setItem("oauth_code", code);
        // console.log("oauth_code", code);

        // console.log("state", state);
        const dataView = {
          oauth_code: code,
        };
        message.destroy();
        message.loading("Loading...");

        window.history.replaceState(null, "", window.location.pathname);
        GenerateRefreshToken(dataView);
      }
    }
  }, [location]);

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
      title: t('credentials.common.sellerId', 'Seller ID'),
      dataIndex: "seller_id",
      key: "seller_id",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: t('credentials.common.region', 'Region'),
      dataIndex: "region",
      key: "region",
      render: () => <span>{t('credentials.common.saudiArabia', 'Saudi Arabia')}</span>,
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
    {
      title: t('credentials.common.actions', 'Actions'),
      key: "actions",
      render: (_, record) => (
        <Button
          type="default"
          danger
          size="small"
          onClick={() => {
            const zidAppId = process.env.REACT_APP_ZID_APP_ID || '4685';
            window.open(`https://web.zid.sa/market/app/${zidAppId}`, "_blank");
          }}
        >
          {t('credentials.common.uninstall', 'Uninstall')}
        </Button>
      ),
    },
  ];

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  return (
    <>
      <div className="amazon-login-container">
        <Row className="mb-4">
          <Col span={24}>
            <Card
              title={t('credentials.zidLogin.addNewAccount', 'Add New Zid Seller Account')}
              extra={
                <Button
                  type="primary"
                  //   icon={<AmazonOutlined />}
                  onClick={() => {
                    const dynamicUrl = `https://oauth.zid.sa/oauth/authorize?client_id=4519&redirect_uri=https://sellerhub.staging.loops.sa/callback-zid&response_type=code`;
                    window.open(dynamicUrl, "_blank");
                  }}
                >
                  {t('credentials.zidLogin.loginButton', 'Login with Zid')}
                </Button>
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
                      credential_type: "Zid-API",
                      marketplace_id: userData?.marketplace_id,
                      seller_type: userData?.seller_type,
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
          type={"sp"}
        />
      </div>
    </>
  );
};

export default ZidLogin;
