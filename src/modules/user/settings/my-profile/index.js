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
import { ProfileWrapper } from "../style";

const { Panel } = Collapse;

function ProfileSettings({ userData }) {
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);

  const handleCancelEmail = () => setIsEditingEmail(false);
  const handleCancelPassword = () => setIsEditingPassword(false);

  useEffect(() => {
    if (userData) {
      form.setFieldsValue({
        fname: userData?.user?.user_data?.first_name || "",
        lname: userData?.user?.user_data?.last_name || "",
        email: userData?.user?.user_data?.email || "",
        phone: userData?.user?.user_data?.contact_no || "",
      });
      setImageUrl(userData?.user?.user_data?.photo || null);
    }
  }, [userData, form]);

  // Function to handle upload
  const handleChange = (info) => {
    if (info.file.status === "uploading") {
      setLoading(true);
      return;
    }
    if (info.file.status === "done") {
      // Get base64 image URL for preview
      getBase64(info.file.originFileObj, (url) => {
        setLoading(false);
        setImageUrl(url);
      });
    }
  };

  // Helper function to convert file to base64
  const getBase64 = (file, callback) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => callback(reader.result));
    reader.readAsDataURL(file);
  };

  // Validate image before upload (optional)
  const beforeUpload = (file) => {
    const isJpgOrPng = file.type === "image/jpg" || file.type === "image/png";
    if (!isJpgOrPng) {
      message.error("You can only upload JPG/PNG files!");
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error("Image must be smaller than 2MB!");
      return false;
    }
    return true;
  };

  const uploadButton = (
    <div>
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </div>
  );

  const handleSubmit = (values) => {
    console.log("Form values:", values);
  };

  return (
    <ProfileWrapper>
      <Row gutter={[24, 24]}>
        {/* Profile Details */}
        <Col xl={12}>
          <Card
            style={{ minHeight: "500px" }}
            title="Profile Details"
            actions={[
              <>
                <Button size="large" color="default" variant="filled">
                  Discard
                </Button>
                ,
                <Button
                  size="large"
                  color="default"
                  variant="solid"
                  className="ms-2"
                  onClick={() => form.submit()}
                >
                  Save Changes
                </Button>
              </>,
            ]}
          >
            <Form form={form} onFinish={handleSubmit} layout="vertical">
              <Row className=" mb-6 mx-0" style={{ alignItems: "center" }}>
                <Col span={8} className="">
                  <label className="col-form-label required fw-bold fs-6">
                    Avatar
                  </label>
                </Col>
                <Col span={16} className="">
                  <Row gutter={16} align="center">
                    <Col span={24} className="">
                      <Upload
                        name="avatar"
                        listType="picture-card"
                        className="avatar-uploader"
                        showUploadList={false}
                        action="/upload" // Replace with your upload URL
                        beforeUpload={beforeUpload}
                        onChange={handleChange}
                      >
                        {imageUrl ? (
                          <Avatar
                            size={128}
                            src={imageUrl}
                            icon={<UserOutlined />}
                            style={{ width: "100%" }}
                          />
                        ) : (
                          uploadButton
                        )}
                      </Upload>
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row className=" mb-6 mx-0" style={{ alignItems: "center" }}>
                <Col span={8} className="">
                  <label className="col-form-label required fw-bold fs-6">
                    Full Name
                  </label>
                </Col>
                <Col span={16} className="">
                  <Row gutter={16} align="center">
                    <Col span={12} className="">
                      <Form.Item
                        name="fname"
                        rules={[
                          { required: true, message: "First name is required" },
                        ]}
                      >
                        <Input size="large" placeholder="First name" />
                      </Form.Item>
                    </Col>

                    <Col span={12} className="">
                      <Form.Item
                        name="lname"
                        rules={[
                          { required: true, message: "Last name is required" },
                        ]}
                      >
                        <Input size="large" placeholder="Last name" />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row className=" mb-6 mx-0" style={{ alignItems: "center" }}>
                <Col span={8} className="">
                  <label className="col-form-label required fw-bold fs-6">
                    Email Address
                  </label>
                </Col>
                <Col span={16} className="">
                  <Row gutter={16} align="center">
                    <Col span={24} className="">
                      <Form.Item
                        name="email"
                        rules={[
                          {
                            required: true,
                            message: "Please enter your email!",
                          },
                          {
                            type: "email",
                            message: "Please enter a valid email!",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Email" />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>

              <Row className=" mb-6 mx-0" style={{ alignItems: "center" }}>
                <Col span={8} className="">
                  <label className="col-form-label required fw-bold fs-6">
                    Contact Phone
                  </label>
                </Col>
                <Col span={16} className="">
                  <Row gutter={16} align="center">
                    <Col span={24} className="">
                      <Form.Item
                        name="phone"
                        rules={[
                          {
                            required: true,
                            message: "Please enter your phone number!",
                          },
                          {
                            pattern: /^\+?[0-9\s]*$/,
                            message: "Invalid phone number",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Phone number" />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Form>
          </Card>
        </Col>

        {/* Sign-in Method */}
        <Col xl={12}>
          <Card style={{ minHeight: "500px" }} title="Sign-in Method">
            {/* Email Section */}
            {!isEditingEmail ? (
              <div className="d-flex flex-wrap align-items-center  mb-5">
                <div id="" className="">
                  <div className="fs-7 text-gray-800 fw-bold mb-1">
                    Email Address
                  </div>
                  <div
                    className="fw-semibold text-gray-800"
                    style={{ fontSize: "14px" }}
                  >
                    {userData?.user?.user_data?.email}
                  </div>
                </div>

                <div id="kt_signin_email_button" className="ms-auto">
                  <Button
                    color="default"
                    size="large"
                    className="px-4"
                    variant="filled"
                    onClick={() => setIsEditingEmail(true)}
                  >
                    Change Email
                  </Button>
                </div>
              </div>
            ) : (
              <Form layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      className="fw-bold"
                      label="Enter New Email Address"
                      name="newEmail"
                    >
                      <Input size="large" placeholder="Enter new email" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      className="fw-bold"
                      label="Confirm Password"
                      name="confirmPassword"
                    >
                      <Input.Password
                        size="large"
                        placeholder="Confirm password"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24} className="mt-5">
                    <Space>
                      <Button size="large" className="px-4" type="primary">
                        Update Email
                      </Button>
                      <Button
                        color="default"
                        size="large"
                        className="px-4"
                        variant="filled"
                        onClick={handleCancelEmail}
                      >
                        Cancel
                      </Button>
                    </Space>
                  </Col>
                </Row>
              </Form>
            )}

            <Divider />

            {!isEditingPassword ? (
              <div className="d-flex flex-wrap align-items-center  mb-5">
                <div id="" className="">
                  <div className="fs-7 text-gray-800 fw-bold mb-1">
                    Password
                  </div>
                  <div
                    className="fw-semibold text-gray-800"
                    style={{ fontSize: "14px" }}
                  >
                    ************
                  </div>
                </div>

                <div id="kt_signin_email_button" className="ms-auto">
                  <Button
                    color="default"
                    size="large"
                    className="px-4"
                    variant="filled"
                    onClick={() => setIsEditingPassword(true)}
                  >
                    Reset Password
                  </Button>
                </div>
              </div>
            ) : (
              <Form layout="vertical">
                <Row gutter={16}>
                  <Col span={8}>
                    <Form.Item
                      className="fw-bold"
                      label="Current Password"
                      name="currentPassword"
                    >
                      <Input.Password
                        size="large"
                        placeholder="Current password"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item
                      className="fw-bold"
                      label="New Password"
                      name="newPassword"
                    >
                      <Input.Password size="large" placeholder="New password" />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item
                      className="fw-bold"
                      label="Confirm New Password"
                      name="confirmNewPassword"
                    >
                      <Input.Password
                        size="large"
                        placeholder="Confirm new password"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={24} className="mt-4">
                    <p className="fs-7">
                      Password must be at least 8 characters and contain
                      symbols.
                    </p>
                  </Col>
                  <Col span={24}>
                    <Space>
                      <Button
                        color="default"
                        size="large"
                        className="px-4"
                        type="primary"
                      >
                        Update Password
                      </Button>
                      <Button
                        color="default"
                        size="large"
                        className="px-4"
                        variant="filled"
                        onClick={handleCancelPassword}
                      >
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

export default ProfileSettings;
