import React, { useEffect, useState } from "react";

import {
  Collapse,
  Form,
  Input,
  Button,
  Upload,
  message,
  Row,
  Col,
  Card,
  Avatar,
  Space,
  Divider,
} from "antd";

import { UserOutlined, LoadingOutlined, PlusOutlined } from "@ant-design/icons";

import { useLocation, useNavigate } from "react-router-dom";

import { ProfileWrapper } from "./style";
import { MakeApiCall } from "../../../apis";
import { ORIGIN } from "../../../config";

const { Panel } = Collapse;

function MyProfile(props) {
  const { userData, setData } = props;

  const [form] = Form.useForm();
  const [resetPasswordForm] = Form.useForm();

  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [resetPasswordLoading, setResetPasswordLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);

  const handleCancelEmail = () => setIsEditingEmail(false);
  const handleCancelPassword = () => setIsEditingPassword(false);

  useEffect(() => {
    if (userData) {
      form.setFieldsValue({
        first_name: userData?.user?.user_data?.first_name || "",
        last_name: userData?.user?.user_data?.last_name || "",
        email: userData?.user?.user_data?.email || "",
        contact_no: userData?.user?.user_data?.contact_no || "",
        // photo: userData?.user?.user_data?.photo || null,
      });
      const imageUrl = `${ORIGIN}${userData?.user?.user_data?.photo}`;

      setFileList([
        {
          uid: "-1",
          name: "image.png",
          status: "done",
          url: imageUrl,
        },
      ]);

      // setImageUrl(ORIGIN + userData?.user?.user_data?.photo || null);
    }
  }, [userData, form]);

  const onSubmit = async (values) => {
    setLoading(true);
    message.destroy();
    message.loading("Updating Profile...", 0);

    const formData = new FormData();
    formData.append("first_name", values.first_name);
    formData.append("last_name", values.last_name);
    formData.append("email", values.email);
    formData.append("contact_no", values.contact_no);

    // Check if fileList is not empty
    if (fileList.length > 0) {
      const file = fileList[0];
      if (file.originFileObj) {
        formData.append("photo", file.originFileObj);
      }
    }

    const response = await MakeApiCall(
      `user/${userData?.user?.user_data?.id}`,
      "put",
      formData,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      setLoading(false);
      message.destroy();
      message.success(response?.message || "Successfully Updated");
      // Update user data in context/state if needed
      // setData({ ...userData, user: { ...userData.user, user_data: { ...userData.user.user_data, ...values } } });
    } else {
      setLoading(false);
      message.destroy();
      message.warning(response?.message || "Failed to update");
    }
  };

  const handleSubmit = () => {
    form
      .validateFields()
      .then((values) => {
        onSubmit(values);
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  // Handle discard action
  const handleReset = () => {
    if (userData?.user?.user_data?.photo) {
      const imageUrl = `${ORIGIN}${userData?.user?.user_data?.photo}`;
      setFileList([
        {
          uid: "-1",
          name: "image.png",
          status: "done",
          url: imageUrl,
        },
      ]);
    }

    form.setFieldsValue({
      first_name: userData?.user?.user_data?.first_name || "",
      last_name: userData?.user?.user_data?.last_name || "",
      email: userData?.user?.user_data?.email || "",
      contact_no: userData?.user?.user_data?.contact_no || "",
    });
  };

  const handleUpload = async ({ file, fileList: newFileList }) => {
    setFileList(newFileList);

    // if (file.status === "done" || file.status === "uploading") {
    //   const base64 = await getBase64(file.originFileObj);

    // }
  };

  const handleRemove = async (file) => {
    setFileList([]);
  };

  const handlePasswordSubmit = async (values) => {
    setResetPasswordLoading(true);
    message.destroy();
    message.loading("Updating password...", 0);

    const response = await MakeApiCall(
      `user/change-password/${userData?.user?.user_data?.id}`,
      "put",
      { ...values },
      true,
      {},
      userData?.token
    );

    if (response?.status) {
      setResetPasswordLoading(false);
      resetPasswordForm.resetFields();
      handleCancelPassword();
      message.destroy();
      message.success(response?.message || "Password updated successfully");
    } else {
      setResetPasswordLoading(false);
      message.destroy();
      message.error(response?.message || "Failed to update password");
    }
  };

  const handlePasswordReset = () => {
    resetPasswordForm
      .validateFields()
      .then((values) => {
        handlePasswordSubmit(values);
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  const uploadButton = (
    <div>
      {<PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </div>
  );

  return (
    <ProfileWrapper>
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Card title="Profile Information">
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              initialValues={{
                first_name: userData?.user?.user_data?.first_name || "",
                last_name: userData?.user?.user_data?.last_name || "",
                email: userData?.user?.user_data?.email || "",
                contact_no: userData?.user?.user_data?.contact_no || "",
              }}
            >
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Form.Item label="Profile Photo">
                    <Upload
                      listType="picture-card"
                      fileList={fileList}
                      onChange={handleUpload}
                      onRemove={handleRemove}
                      beforeUpload={() => false}
                      maxCount={1}
                    >
                      {fileList.length >= 1 ? null : uploadButton}
                    </Upload>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="First Name"
                    name="first_name"
                    rules={[
                      { required: true, message: "Please enter first name" },
                    ]}
                  >
                    <Input placeholder="Enter first name" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Last Name"
                    name="last_name"
                    rules={[
                      { required: true, message: "Please enter last name" },
                    ]}
                  >
                    <Input placeholder="Enter last name" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                      { required: true, message: "Please enter email" },
                      { type: "email", message: "Please enter valid email" },
                    ]}
                  >
                    <Input placeholder="Enter email" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="Contact Number"
                    name="contact_no"
                    rules={[
                      { required: true, message: "Please enter contact number" },
                    ]}
                  >
                    <Input placeholder="Enter contact number" />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Space>
                    <Button
                      color="default"
                      size="large"
                      className="px-4"
                      type="primary"
                      loading={loading}
                      onClick={() => handleSubmit()}
                    >
                      Update Profile
                    </Button>
                    <Button
                      color="default"
                      size="large"
                      className="px-4"
                      variant="filled"
                      onClick={handleReset}
                    >
                      Discard
                    </Button>
                  </Space>
                </Col>
              </Row>
            </Form>
          </Card>
        </Col>

        <Col span={24}>
          <Card title="Change Password">
            {!isEditingPassword ? (
              <Row gutter={[16, 16]}>
                <Col span={24}>
                  <Button
                    type="primary"
                    onClick={() => setIsEditingPassword(true)}
                  >
                    Change Password
                  </Button>
                </Col>
              </Row>
            ) : (
              <Form
                form={resetPasswordForm}
                layout="vertical"
                onFinish={handlePasswordReset}
              >
                <Row gutter={[16, 16]}>
                  <Col span={24}>
                    <Form.Item
                      label="Current Password"
                      name="current_password"
                      rules={[
                        { required: true, message: 'Please enter current password' }
                      ]}
                    >
                      <Input.Password placeholder="Enter current password" />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      label="New Password"
                      name="new_password"
                      rules={[
                        { required: true, message: 'Please enter new password' },
                        { min: 6, message: 'Password must be at least 6 characters' }
                      ]}
                    >
                      <Input.Password placeholder="Enter new password" />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      label="Confirm New Password"
                      name="confirm_password"
                      dependencies={['new_password']}
                      rules={[
                        { required: true, message: 'Please confirm new password' },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('new_password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('Passwords do not match'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password placeholder="Confirm new password" />
                    </Form.Item>
                  </Col>
                  <Col span={24}>
                    <Space>
                      <Button
                        type="primary"
                        loading={resetPasswordLoading}
                        onClick={handlePasswordReset}
                      >
                        Update Password
                      </Button>
                      <Button onClick={handleCancelPassword}>
                        Cancel
                      </Button>
                    </Space>
                  </Col>
                </Row>
              </Form>
            )}
          </Card>
        </Col>
      </Row>
    </ProfileWrapper>
  );
}

export default MyProfile;