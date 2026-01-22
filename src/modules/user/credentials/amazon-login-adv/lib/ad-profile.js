import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Table, Button, message } from "antd";
import dayjs from "dayjs";
import { MakeApiCall } from "../../../../../apis";

const AdProfile = ({
  loading,
  visible,
  data,
  onClose,
  setModalListData,
  selectedRowKeys,
  setSelectedRowKeys,
  userData,
}) => {
  const { t } = useTranslation();
  const columns = [
    {
      title: t('credentials.adProfile.profileId', 'Profile ID'),
      dataIndex: "profileId",
      key: "profileId",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.countryCode', 'Country Code'),
      dataIndex: "countryCode",
      key: "countryCode",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.currencyCode', 'Currency Code'),
      dataIndex: "currencyCode",
      key: "currencyCode",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.timezone', 'Timezone'),
      dataIndex: "timezone",
      key: "timezone",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.marketplaceStringId', 'Marketplace String ID'),
      dataIndex: ["accountInfo", "marketplaceStringId"],
      key: "marketplaceStringId",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.accountId', 'Account ID'),
      dataIndex: ["accountInfo", "id"],
      key: "accountId",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.accountType', 'Account Type'),
      dataIndex: ["accountInfo", "type"],
      key: "accountType",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.accountName', 'Account Name'),
      dataIndex: ["accountInfo", "name"],
      key: "accountName",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: t('credentials.adProfile.validPaymentMethod', 'Valid Payment Method'),
      dataIndex: ["accountInfo", "validPaymentMethod"],
      key: "validPaymentMethod",
      render: (e) => {
        return <span>{e ? t('credentials.adProfile.yes', 'Yes') : t('credentials.adProfile.no', 'No')}</span>;
      },
    },
  ];

  const onSelectChange = (newSelectedRowKeys) => {
    console.log("selectedRowKeys changed: ", newSelectedRowKeys);
    setSelectedRowKeys(newSelectedRowKeys);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  //   console.log(selectedRowKeys, "sleected row key in modal list");

  const handleOk = async () => {
    const body = {
      ad_profile_ids: selectedRowKeys,
    };

    const response = await MakeApiCall(
      `user-credential/save-ad-profile`,
      "post",
      body,
      true,
      {},
      userData?.token
    );

    console.log(body);
    if (response?.status) {
      message.success("User Credential Added");
      console.log("got data", response);
      // setModalListData([...data]);
      onClose();
    } else {
      message.warning(response?.message);
      onClose();
    }
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      title={t('credentials.adProfile.modalTitle', 'Marketplace Ads Credentials')}
      width={1000}
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Table
        // loading={loading}
        rowSelection={rowSelection}
        pagination={false}
        columns={columns}
        dataSource={data}
        rowKey={(record) => record.profileId}
        scroll={{
          y: 240,
          x: 1800,
        }}
      />
    </Modal>
  );
};

export default AdProfile;
