import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Drawer, message, Skeleton } from "antd";
import { MakeApiCall } from "../../../../../apis";
import Table1 from "../../../../../components/tables/table1";

const ShipmentDetailDrawer = ({ open, onClose, userData, shipmentId }) => {
  const { t } = useTranslation();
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
      title: t('orderSummary.shipmentId', 'Shipment ID'),
      dataIndex: "shipment_id",
      key: "shipment_id",
    },
    {
      title: t('orderSummary.shipmentStatus', 'Shipment Status'),
      dataIndex: "shipment_status",
      key: "shipment_status",
    },
    {
      title: t('orderSummary.sellerSku', 'Seller SKU'),
      dataIndex: "seller_sku",
      key: "seller_sku",
    },
    {
      title: t('orderSummary.asin', 'ASIN'),
      dataIndex: "asin",
      key: "asin",
    },
    {
      title: t('orderSummary.fnsku', 'FNSKU'),
      dataIndex: "fnsku",
      key: "fnsku",
    },
    {
      title: t('orderSummary.imageUrl', 'Image URL'),
      dataIndex: "image_url",
      key: "image_url",
      render: (text) =>
        text ? (
          <img src={text} alt="Product" style={{ width: 50, height: 50 }} />
        ) : (
          t('orderSummary.noImage', 'No Image')
        ),
    },
    {
      title: t('orderSummary.quantityInCase', 'Quantity in Case'),
      dataIndex: "quantity_in_case",
      key: "quantity_in_case",
    },
    {
      title: t('orderSummary.quantityReceived', 'Quantity Received'),
      dataIndex: "quantity_received",
      key: "quantity_received",
    },
    {
      title: t('orderSummary.quantityShipped', 'Quantity Shipped'),
      dataIndex: "quantity_shipped",
      key: "quantity_shipped",
    },
    {
      title: t('orderSummary.difference', 'Difference'),
      dataIndex: "difference",
      key: "difference",
    },
    {
      title: t('orderSummary.prepInstruction', 'Prep Instruction'),
      dataIndex: "prep_instruction",
      key: "prep_instruction",
      render: (text) => text || "N/A",
    },
    {
      title: t('orderSummary.prepOwner', 'Prep Owner'),
      dataIndex: "prep_owner",
      key: "prep_owner",
      render: (text) => text || "N/A",
    },
    {
      title: t('orderSummary.prepDetailsList', 'Prep Details List'),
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
