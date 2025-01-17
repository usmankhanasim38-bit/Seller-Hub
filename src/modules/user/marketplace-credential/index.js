import React, { useState } from "react";
import { Tabs, Table, Select, Button, Tooltip, Empty, Form } from "antd";
import { SearchOutlined, AmazonOutlined } from "@ant-design/icons";
import styled from "styled-components";
import AdvertiseCredentialModal from "./lib/advertise-credential";

const { TabPane } = Tabs;

const Wrapper = styled.div`
  &.fadeInRight {
    animation: fadeInRight 0.5s;
  }

  @keyframes fadeInRight {
    from {
      opacity: 0;
      transform: translateX(20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
`;

const StyledTable = styled(Table)`
  .ant-table-thead > tr > th {
    font-weight: bold;
    color: #333;
  }
`;

const StyledTabs = styled(Tabs)`
  .ant-tabs-nav {
    margin-bottom: 20px;
  }
`;

const StyledCard = styled.div`
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
`;

const MarketPlaceCrdential = () => {
  const [tab, setTab] = useState(1);
  const [listLoading, setListLoading] = useState(false);
  const [list, setList] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const handleLoginWithAmazon = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleFormSubmit = (values) => {
    console.log("Form values:", values);
    setIsModalVisible(false);
    form.resetFields();
  };

  const columnsSPAPI = [
    { title: "#", dataIndex: "index", key: "index", width: 75 },
    {
      title: "Seller Account Name",
      dataIndex: "seller_name",
      key: "seller_name",
      width: 175,
    },
    { title: "ARN", dataIndex: "role_arn", key: "role_arn", width: 75 },
    { title: "Region", dataIndex: "region", key: "region", width: 100 },
    {
      title: "Credential Type",
      dataIndex: "credential_type",
      key: "credential_type",
      width: 150,
    },
    {
      title: "Marketplace",
      dataIndex: "marketplace",
      key: "marketplace",
      width: 75,
    },
    {
      title: "AWS Access Key",
      dataIndex: "access_key",
      key: "access_key",
      width: 75,
    },
    {
      title: "AWS Secret Key",
      dataIndex: "secret_key",
      key: "secret_key",
      width: 150,
    },
    {
      title: "LWA ClientID",
      dataIndex: "client_id",
      key: "client_id",
      width: 175,
    },
    {
      title: "LWA Secret",
      dataIndex: "client_secret",
      key: "client_secret",
      width: 175,
    },
    {
      title: "Refresh Token",
      dataIndex: "refresh_token",
      key: "refresh_token",
      width: 225,
    },
  ];

  const columnsAdvertising = [
    { title: "#", dataIndex: "index", key: "index", width: 75 },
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

  const dataSPAPI = list
    ?.filter((d) => d?.credential_type !== "Advertising-API")
    ?.map((d, i) => {
      const credential = JSON.parse(d?.credential_details || {});
      return {
        key: i,
        index: i + 1,
        ...credential,
        credential_type: d?.credential_type,
        marketplace: d?.marketplace,
      };
    });

  const dataAdvertising = list
    ?.filter((d) => d?.credential_type === "Advertising-API")
    ?.map((d, i) => {
      const credential_details = JSON.parse(d?.credential_details || {});
      return {
        key: i,
        index: i + 1,
        ...credential_details,
        credential_type: d?.credential_type,
      };
    });

  return (
    <Wrapper className="fadeInRight">
      <StyledTabs
        activeKey={tab.toString()}
        onChange={(key) => setTab(parseInt(key))}
      >
        <TabPane tab="Amazon SP API Credentials" key="1">
          <StyledCard>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <h3 style={{ fontWeight: "bold", color: "#333" }}>
                Amazon SP API Credentials List
              </h3>
              <div style={{ display: "flex", gap: 10 }}>
                <Select
                  placeholder="Select Marketplace"
                  style={{ width: 200 }}
                />
                <Button type="primary" icon={<SearchOutlined />} />
              </div>
            </div>
            {listLoading ? (
              <div>Loading...</div>
            ) : dataSPAPI?.length > 0 ? (
              <StyledTable
                columns={columnsSPAPI}
                dataSource={dataSPAPI}
                scroll={{ x: true }}
              />
            ) : (
              <Empty description="No data found..." />
            )}
          </StyledCard>
        </TabPane>
        <TabPane tab="Amazon Advertising Credentials" key="2">
          <StyledCard>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <h3 style={{ fontWeight: "bold", color: "#333" }}>
                Amazon Advertising Credentials List
              </h3>
              <Button
                type="primary"
                icon={<AmazonOutlined />}
                onClick={() => handleLoginWithAmazon()}
              >
                Login with Amazon
              </Button>
            </div>
            {listLoading ? (
              <div>Loading...</div>
            ) : dataAdvertising?.length > 0 ? (
              <StyledTable
                columns={columnsAdvertising}
                dataSource={dataAdvertising}
                scroll={{ x: true }}
              />
            ) : (
              <Empty description="No data found..." />
            )}
          </StyledCard>
        </TabPane>
      </StyledTabs>
      <AdvertiseCredentialModal
        visible={isModalVisible}
        onClose={handleCancel}
      />
    </Wrapper>
  );
};

export default MarketPlaceCrdential;
