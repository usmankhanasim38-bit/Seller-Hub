import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Modal, Form, Input, Select, Button } from "antd";

const { Option } = Select;

const ShippingDetailsModal = ({
  visible,
  onCancel,
  onSave,
  selectedOrder,
  carrierCodeData,
  carrierNameList,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [submitLoading, setSubmitLoading] = React.useState(false);

  useEffect(() => {
    setSubmitLoading(false);
    if (selectedOrder?.shipment_details?.is_update_amazon == 1) {
      form.setFieldsValue({
        courier_code: selectedOrder.shipment_details.courier_code || null,
        carrier_name: selectedOrder.shipment_details.carrier_name || null,
        tracking_number: selectedOrder.shipment_details.tracking_number || null,
      });
    } else {
      form.resetFields();
    }
  }, [selectedOrder, form]);

  const handleSave = () => {
    form
      .validateFields()
      .then((values) => {
        setSubmitLoading(true);
        onSave(values);
        // form.resetFields();
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  return (
    <Modal
      title={t('shipping.shippingDetails', 'Shipping Details')}
      open={visible}
      onCancel={onCancel}
      onOk={handleSave}
      footer={[
        <Button key="back" onClick={onCancel}>
          {t('shipping.cancel', 'Cancel')}
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={submitLoading}
          onClick={handleSave}
        >
          {false ? t('shipping.update', 'Update') : t('shipping.submit', 'Submit')}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="courier_code"
          label={t('shipping.carrierCode', 'Carrier Code')}
          rules={[{ required: true, message: t('shipping.pleaseSelectCarrierCode', 'Please select a carrier code') }]}
        >
          <Select
            placeholder={t('shipping.selectCarrierCode', 'Select Carrier Code')}
            options={carrierCodeData}
            onChange={(e) => {
              console.log(e, "e");
              console.log(carrierNameList[e], "carrierNameList[e]");
              console.log(carrierNameList, "carrierNameList");
              form.setFieldsValue({
                carrier_name: carrierNameList[e],
              });
            }}
          ></Select>
        </Form.Item>
        <Form.Item name="carrier_name" label={t('shipping.carrierName', 'Carrier Name')}>
          <Input disabled />
        </Form.Item>
        <Form.Item
          name="tracking_number"
          label={t('shipping.trackingId', 'Tracking ID')}
          rules={[{ required: true, message: t('shipping.pleaseEnterTrackingId', 'Please enter a tracking ID') }]}
        >
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ShippingDetailsModal;
