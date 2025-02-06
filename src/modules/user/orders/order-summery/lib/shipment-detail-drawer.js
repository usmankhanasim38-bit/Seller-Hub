import React, { useEffect, useState } from "react";
import styled from "styled-components";
import {
  Drawer,
  Typography,
  Space,
  Card,
  Tag,
  Row,
  Col,
  Divider,
  Statistic,
  message,
  Skeleton,
} from "antd";
import {
  ShopOutlined,
  DollarOutlined,
  GlobalOutlined,
  BarcodeOutlined,
  ShoppingOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  TagOutlined,
  BoxPlotOutlined,
  UserOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import { MakeApiCall } from "../../../../../apis";
import { ConvertParams } from "../../../../../config";
import Table1 from "../../../../../components/tables/table1";
import { render } from "@testing-library/react";

const { Text, Title } = Typography;

const ShipmentDetailDrawer = ({ open, onClose, userData, shipmentId }) => {
  const [loading, setLoading] = useState(false);
  const [shipmentData, setShipmentData] = useState([]);

  useEffect(() => {
    if (open && shipmentId) {
      fetchShipmentDetails(shipmentId);
    }
  }, [open, shipmentId]);

  const fetchShipmentDetails = async (id) => {
    setLoading(true);

    const response = await MakeApiCall(
      `get-shipments-details/${id}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setLoading(false);
      console.log(response, "response");
      setShipmentData(response.data);
    } else {
      setLoading(false);
      message.error(response?.message || "Failed to fetch order details.");
    }
  };

  if (loading) {
    return (
      <Drawer open={open} onClose={onClose} width={600}>
        <Skeleton active />
      </Drawer>
    );
  }

  if (!shipmentData) return null;

  const columns = [
    // {
    //   title: "ID",
    //   dataIndex: "id",
    //   key: "id",
    // },
    {
      title: "Shipment ID",
      dataIndex: "shipment_id",
      key: "shipment_id",
    },
    {
      title: "Shipment Status",
      dataIndex: "shipment_status",
      key: "shipment_status",
    },
    {
      title: "Seller SKU",
      dataIndex: "seller_sku",
      key: "seller_sku",
    },
    {
      title: "ASIN",
      dataIndex: "asin",
      key: "asin",
    },
    {
      title: "FNSKU",
      dataIndex: "fnsku",
      key: "fnsku",
    },
    {
      title: "Image URL",
      dataIndex: "image_url",
      key: "image_url",
      render: (text) =>
        text ? (
          <img src={text} alt="Product" style={{ width: 50, height: 50 }} />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Quantity in Case",
      dataIndex: "quantity_in_case",
      key: "quantity_in_case",
    },
    {
      title: "Quantity Received",
      dataIndex: "quantity_received",
      key: "quantity_received",
    },
    {
      title: "Quantity Shipped",
      dataIndex: "quantity_shipped",
      key: "quantity_shipped",
    },
    {
      title: "Difference",
      dataIndex: "difference",
      key: "difference",
    },
    {
      title: "Prep Instruction",
      dataIndex: "prep_instruction",
      key: "prep_instruction",
      render: (text) => text || "N/A",
    },
    {
      title: "Prep Owner",
      dataIndex: "prep_owner",
      key: "prep_owner",
      render: (text) => text || "N/A",
    },
    {
      title: "Prep Details List",
      dataIndex: "prep_details_list",
      key: "prep_details_list",
      render: (text) => text || "N/A",
    },
  ];

  return (
    <Drawer open={open} onClose={onClose} width={600} title={shipmentId}>
      <Table1
        dataSource={shipmentData}
        columns={columns}
        loading={loading}
        rowKey="id"
        bordered
        pagination={true}
        scroll={{ x: "max-content" }}
      />
    </Drawer>
  );
};

export default ShipmentDetailDrawer;
