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

const SallaLogin = ({ userData }) => {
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

  // New state for callback handling
  const [callbackModalVisible, setCallbackModalVisible] = useState(false);
  const [callbackData, setCallbackData] = useState(null);
  const [linkingStore, setLinkingStore] = useState(false);

  useEffect(() => {
    getMarketplaceRegionList();
    getUserCredentials({
      page: 1,
      "per-page": perPage,
      credential_type: "Salla-API",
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
      `salla/generate-refresh-token`,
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
        credential_type: "Salla-API",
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

  // New function to handle callback with link_store_token
  const handleCallbackWithToken = async (linkStoreToken, storeId, storeName) => {
    setLinkingStore(true);
    message.loading("Linking store...", 0);

    try {
      const response = await MakeApiCall(
        `callback-salla?link_store_token=${linkStoreToken}`,
        "post",
        {
          link_store_token: linkStoreToken
        },
        true,
        {},
        userData?.token
      );

      if (response?.status) {
        message.destroy();
        message.success("Store linked successfully!");
        
        // Refresh user credentials
        getUserCredentials({
          page: 1,
          "per-page": perPage,
          credential_type: "Salla-API",
          marketplace_id: userData?.marketplace_id,
          seller_type: userData?.seller_type,
        });
        
        // Close modal and clean URL
        setCallbackModalVisible(false);
        setCallbackData(null);
        window.history.replaceState(null, "", window.location.pathname);
      } else {
        message.destroy();
        message.error(response?.message || "Failed to link store");
      }
    } catch (error) {
      message.destroy();
      message.error("Error linking store: " + (error.message || "Unknown error"));
    } finally {
      setLinkingStore(false);
    }
  };

  useEffect(() => {
    if (location.pathname.includes("/callback-salla")) {
      if (location?.search) {
        const urlParams = new URLSearchParams(location.search);
        const linkStoreToken = urlParams.get('link_store_token');
        const storeId = urlParams.get('id');
        const storeName = urlParams.get('name');
        const code = urlParams.get('code');
        const state = urlParams.get('state');

        // Handle link_store_token callback (new flow)
        if (linkStoreToken && storeId && storeName) {
          setCallbackData({
            linkStoreToken,
            storeId,
            storeName: decodeURIComponent(storeName)
          });
          setCallbackModalVisible(true);
          return;
        }

        // Handle OAuth code callback (existing flow)
        if (code) {
          const dataView = {
            oauth_code: code,
          };
          message.destroy();
          message.loading("Loading...");

          window.history.replaceState(null, "", window.location.pathname);
          GenerateRefreshToken(dataView);
        }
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
      title: "Seller Account Name",
      dataIndex: "seller_name",
      key: "seller_name",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: "Seller ID",
      dataIndex: "seller_id",
      key: "seller_id",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: "Credential Type",
      dataIndex: "credential_type",
      key: "credential_type",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: "Marketplace",
      dataIndex: "marketplace",
      key: "marketplace",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: "Marketplace ID",
      dataIndex: "marketplace_id",
      key: "marketplace_id",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: "Region",
      dataIndex: "region",
      key: "region",
      render: (text) => <span>{text || "-"}</span>,
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      render: (text) => dayjs.unix(text).format("D MMM YYYY hh:mm A"),
    },
    {
      title: "Updated At",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (text) => dayjs.unix(text).format("D MMM YYYY hh:mm A"),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Button
          type="default"
          danger
          size="small"
          onClick={() => {
            window.open("https://s.salla.sa/apps/installed", "_blank");
          }}
        >
          Uninstall
        </Button>
      ),
    },
  ];

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleCallbackModalCancel = () => {
    setCallbackModalVisible(false);
    setCallbackData(null);
    window.history.replaceState(null, "", window.location.pathname);
  };

  const handleConfirmLinkStore = () => {
    if (callbackData) {
      handleCallbackWithToken(
        callbackData.linkStoreToken,
        callbackData.storeId,
        callbackData.storeName
      );
    }
  };

  return (
    <>
      <div className="amazon-login-container">
        <Row className="mb-4">
          <Col span={24}>
            <Card
              title="Add New Salla Seller Account"
              extra={
                <Button
                  type="primary"
                  //   icon={<AmazonOutlined />}
                  onClick={() => {
                    const dynamicUrl = `https://accounts.salla.sa/oauth2/auth?client_id=34bf56d2-98b0-4fa1-9f94-12a8f2f4ee4b&response_type=code&redirect_uri=https://sellerhub.loops.sa/callback-salla&scope=offline_access&state=54645455`;

                    window.open(dynamicUrl, "_blank");
                  }}
                  disabled={userCredData?.length >= 1}
                >
                  Login with Salla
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
                      credential_type: "Salla-API",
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

        {/* Callback Confirmation Modal */}
        <Modal
          title="Link Salla Store"
          open={callbackModalVisible}
          onOk={handleConfirmLinkStore}
          onCancel={handleCallbackModalCancel}
          confirmLoading={linkingStore}
          okText="Link Store"
          cancelText="Cancel"
          okButtonProps={{ type: "primary" }}
        >
          {callbackData && (
            <div>
              <p>Are you sure you want to link this Salla store to your account?</p>
              <div style={{ background: '#f5f5f5', padding: '16px', borderRadius: '6px', marginTop: '16px' }}>
                <p><strong>Store Name:</strong> {callbackData.storeName}</p>
                <p><strong>Store ID:</strong> {callbackData.storeId}</p>
                <p><strong>Token:</strong> <code style={{ fontSize: '12px', wordBreak: 'break-all' }}>{callbackData.linkStoreToken}</code></p>
              </div>
              <p style={{ marginTop: '16px', color: '#666', fontSize: '14px' }}>
                This will connect your SellerHub account with this Salla store and enable data synchronization.
              </p>
            </div>
          )}
        </Modal>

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

export default SallaLogin;
