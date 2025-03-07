import React, { useState } from "react";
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
  const columns = [
    {
      title: "Profile ID",
      dataIndex: "profileId",
      key: "profileId",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Country Code",
      dataIndex: "countryCode",
      key: "countryCode",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Currency Code",
      dataIndex: "currencyCode",
      key: "currencyCode",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Timezone",
      dataIndex: "timezone",
      key: "timezone",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Marketplace String ID",
      dataIndex: ["accountInfo", "marketplaceStringId"],
      key: "marketplaceStringId",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Account ID",
      dataIndex: ["accountInfo", "id"],
      key: "accountId",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Account Type",
      dataIndex: ["accountInfo", "type"],
      key: "accountType",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Account Name",
      dataIndex: ["accountInfo", "name"],
      key: "accountName",
      render: (e) => {
        return <span>{e || "-"}</span>;
      },
    },
    {
      title: "Valid Payment Method",
      dataIndex: ["accountInfo", "validPaymentMethod"],
      key: "validPaymentMethod",
      render: (e) => {
        return <span>{e ? "Yes" : "No"}</span>;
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
      title="Marketplace Ads Credentials"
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
