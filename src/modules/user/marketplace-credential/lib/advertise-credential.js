import React from "react";
import { Modal, Form, Input, Button } from "antd";

const AdvertiseCredentialModal = ({ visible, onClose }) => {
  const [form] = Form.useForm();

  const handleFormSubmit = (values) => {
    console.log("Form values:", values);
    onClose();
    form.resetFields();
  };

  return (
    <Modal
      title="Login with Amazon"
      visible={visible}
      onCancel={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" onClick={() => form.submit()}>
            Submit
          </Button>
        </>
      }
    >
      <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
        <Form.Item
          label="Seller Name"
          name="sellerName"
          rules={[{ required: true, message: "Please enter the seller name!" }]}
        >
          <Input placeholder="Enter Seller Name" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AdvertiseCredentialModal;
