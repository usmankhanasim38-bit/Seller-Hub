import React, { useEffect } from "react";
import { Modal, Form, Input, Select, Button } from "antd";

const { Option } = Select;

const ShippingDetailsModal = ({
  visible,
  onCancel,
  onSave,
  selectedOrder,
  carrierCodeData,
}) => {
  const [form] = Form.useForm();
  const [submitLoading, setSubmitLoading] = React.useState(false);

  useEffect(() => {
    setSubmitLoading(false);
    if (selectedOrder) {
      form.setFieldsValue({
        courier_code: selectedOrder.courier_code || null,
        carrier_name: selectedOrder.carrier_name || null,
        tracking_number: selectedOrder.tracking_number || null,
      });
    }
  }, [selectedOrder, form]);

  const handleSave = () => {
    form
      .validateFields()
      .then((values) => {
        setSubmitLoading(true);
        onSave(values);
        form.resetFields();
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  return (
    <Modal
      title="Shipping Details"
      open={visible}
      onCancel={onCancel}
      onOk={handleSave}
      footer={[
        <Button key="back" onClick={onCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={submitLoading}
          onClick={handleSave}
        >
          {false ? "Update" : "Submit"}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="courier_code"
          label="Carrier Code"
          rules={[{ required: true, message: "Please select a carrier code" }]}
        >
          <Select
            placeholder="Select Carrier Code"
            options={carrierCodeData}
            onChange={(e) => {
              form.setFieldsValue({
                carrier_name: e,
              });
            }}
          ></Select>
        </Form.Item>
        <Form.Item name="carrier_name" label="Carrier Name">
          <Input disabled />
        </Form.Item>
        <Form.Item
          name="tracking_number"
          label="Tracking ID"
          rules={[{ required: true, message: "Please enter a tracking ID" }]}
        >
          <Input />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ShippingDetailsModal;
