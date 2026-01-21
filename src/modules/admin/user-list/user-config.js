import { Button, Form, Input, Modal, Upload, Row, Col, Select } from "antd";
import React, { useEffect, useState } from "react";
import { UserOutlined, LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { ORIGIN } from "../../../config";
import { PhoneInput } from "react-international-phone";

const UserModal = ({
  visible,
  onCancel,
  onSubmit,
  data,
  fileList,
  setFileList,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setLoading(false);
      form.resetFields();
      if (data?.id) {
        form.setFieldsValue({
          first_name: data?.first_name,
          last_name: data?.last_name,
          email: data?.email,
          contact_no: data?.contact_no || "",
        });
        if (data?.photo) {
          const imageUrl = `${ORIGIN}${data?.photo}`;
          setFileList([
            {
              uid: "-1",
              name: "image.png",
              status: "done",
              url: imageUrl,
            },
          ]);
        }
      } else {
        form.setFieldsValue({
          user_type: 2,
        });
        setFileList([]);
      }
    }
  }, [visible, form, data]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        setLoading(true);
        onSubmit(values);
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  const handleUpload = async ({ file, fileList: newFileList }) => {
    setFileList(newFileList);
  };

  const handleRemove = async (file) => {
    setFileList([]);
  };

  const uploadButton = (
    <div>
      {<PlusOutlined />}
      <div style={{ marginBlockStart: 8 }}>Upload</div>
    </div>
  );

  return (
    <Modal
      open={visible}
      title={data ? "Edit User" : "Create a New User"}
      onCancel={onCancel}
      footer={[
        <Button key="back" onClick={onCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleOk}
          style={{ marginInlineStart: 8 }}
        >
          {data ? "Update" : "Submit"}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="userForm">
        <Form.Item name="photo" label="Profile Picture">
          <Upload
            listType="picture-card"
            fileList={fileList}
            name="photo"
            beforeUpload={() => false}
            accept=".png, .jpg, .jpeg"
            onChange={handleUpload}
            onRemove={handleRemove}
          >
            {fileList.length >= 1 ? null : uploadButton}
          </Upload>
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="first_name"
              label="First Name"
              rules={[{ required: true, message: "Please input your name!" }]}
            >
              <Input placeholder="Enter your first name" size="large" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="last_name"
              label="Last Name"
              rules={[{ required: true, message: "Please input your name!" }]}
            >
              <Input placeholder="Enter your last name" size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: "Please input your email!" },
                { type: "email", message: "Please enter a valid email!" },
              ]}
            >
              <Input placeholder="Enter your email" size="large" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="contact_no"
              label="Contact Number"
              rules={[
                {
                  required: true,
                  message: "Please enter your contact number!",
                },
                // {
                //   min: 10,
                //   message: "Contact number must be at least 10 digits!",
                // },
              ]}
            >
              <PhoneInput
                defaultCountry="sa"
                disableDialCodePrefill={true}
                placeholder="Enter your contact number"
                value={form.getFieldValue("contact_no") || ""}
                onChange={(phone) => form.setFieldsValue({ contact_no: phone })}
                inputStyle={{ width: "100%", textAlign: "inherit" }}
                className="custom-phone-input"
              />
            </Form.Item>
          </Col>
        </Row>

        {!data && (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="password"
                  label="Password"
                  rules={[
                    { required: true, message: "Please input your password!" },
                  ]}
                >
                  <Input.Password placeholder="Enter your password" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="confirm_password"
                  label="Confirm Password"
                  dependencies={["password"]}
                  rules={[
                    {
                      required: true,
                      message: "Please confirm your password!",
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("password") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error("Passwords do not match!")
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password placeholder="Confirm your password" />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}
      </Form>
    </Modal>
  );
};

export default UserModal;
