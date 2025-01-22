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
import { ENDPOINT, ORIGIN, Types } from "../../../../config";
import { MakeApiCall } from "../../../../apis";

const { Panel } = Collapse;

function ProfileSettings(props) {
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
    message.destroy();
    message.loading("Updating Profile Record...", 0);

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
    } else {
      // formData.append("photo", null);
    }

    // values.images.forEach((image) => {
    //   formData.append("TemplateTypeImage[template_image][]", image);
    // });

    // if (selectedImage) {
    //   formData.append("photo", selectedImage);
    // }

    const response = await MakeApiCall(
      `user/${userData?.user?.user_data?.id}`,
      "post",
      formData,
      true,
      {},
      userData?.token
    );
    if (response?.status) {
      console.log(response, "response");

      const obj = {
        ...userData,
        user: {
          auth_token: userData?.user?.auth_token,
          user_data: response.data,
        },
      };

      console.log(userData, "userData", obj, "obj");
      setData(obj);

      setLoading(false);
      message.destroy();
      message.success(response?.message || "Successfully Updated");
    } else {
      setLoading(false);
      message.destroy();
      message.warning(response?.message || "Failed to create");
    }
  };

  // Handle form submission
  const handleSubmit = () => {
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
    const response = await MakeApiCall(
      `change-password/${userData?.user?.user_data?.id}`,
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
      message.success(response?.message || "Successfully Updated");
    } else {
      setResetPasswordLoading(false);
      message.destroy();
      message.warning(response?.message || "Failed to create");
    }
  };

  const handlePasswordReset = () => {
    resetPasswordForm
      .validateFields()
      .then((values) => {
        setResetPasswordLoading(true);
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
        {/* Profile Details */}
        <Col xl={12}>
          <Card
            style={{ minHeight: "500px" }}
            title="Profile Details"
            actions={[
              <>
                <Button
                  size="large"
                  color="default"
                  variant="filled"
                  onClick={handleReset}
                >
                  Discard
                </Button>

                <Button
                  size="large"
                  color="default"
                  variant="solid"
                  className="ms-2"
                  onClick={() => handleSubmit()}
                  loading={loading}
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
                        listType="picture-card"
                        fileList={fileList}
                        name="photo"
                        beforeUpload={() => false} // Prevent automatic upload
                        accept=".png, .jpg, .jpeg"
                        // onPreview={handlePreview}
                        onChange={handleUpload}
                        onRemove={handleRemove}
                      >
                        {fileList.length >= 1 ? null : uploadButton}
                      </Upload>

                      {/* <Upload
                        name="avatar"
                        listType="picture-card"
                        className="avatar-uploader"
                        showUploadList={false}
                        // action="/upload" // Replace with your upload URL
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
                      </Upload> */}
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
                        name="first_name"
                        rules={[
                          { required: true, message: "First name is required" },
                        ]}
                      >
                        <Input size="large" placeholder="First name" />
                      </Form.Item>
                    </Col>

                    <Col span={12} className="">
                      <Form.Item
                        name="last_name"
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
                    Contact No.
                  </label>
                </Col>
                <Col span={16} className="">
                  <Row gutter={16} align="center">
                    <Col span={24} className="">
                      <Form.Item
                        name="contact_no"
                        rules={[
                          {
                            required: true,
                            message: "Please enter your Contact number!",
                          },
                          {
                            pattern: /^\+?[0-9\s]*$/,
                            message: "Invalid Contact number",
                          },
                        ]}
                      >
                        <Input size="large" placeholder="Contact number" />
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
            {/* {!isEditingEmail ? (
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
                    style={{ display: "none" }}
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
            )} */}

            {/* <Divider /> */}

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
              <Form
                form={resetPasswordForm}
                onFinish={handlePasswordReset}
                layout="vertical"
              >
                <Row gutter={16}>
                  <Col span={8}>
                    <Form.Item
                      name="current_password"
                      rules={[
                        {
                          required: true,
                          message: "Please enter your current password!",
                        },
                        {
                          min: 8,
                          message: "Password must be at least 8 characters!",
                        },
                      ]}
                    >
                      <Input
                        type="password"
                        className="form-control form-control-lg fs-7"
                        name="current_password"
                        id="current_password"
                        placeholder="Current Password"
                        autoComplete="password"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item
                      name="new_password"
                      rules={[
                        {
                          required: true,
                          message: "Please enter your current password!",
                        },
                        {
                          min: 8,
                          message: "Password must be at least 8 characters!",
                        },
                      ]}
                    >
                      <Input
                        type="password"
                        className="form-control form-control-lg fs-7"
                        name="new_password"
                        id="new_password"
                        placeholder="New Password"
                        autoComplete="new-password"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={8}>
                    <Form.Item
                      name="confirm_password"
                      dependencies={["new_password"]}
                      rules={[
                        {
                          required: true,
                          message: "Please confirm your new password!",
                        },
                        {
                          min: 8,
                          message: "Password must be at least 8 characters!",
                        },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (
                              !value ||
                              getFieldValue("new_password") === value
                            ) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error(
                                "The two passwords that you entered do not match!"
                              )
                            );
                          },
                        }),
                      ]}
                    >
                      <Input
                        type="password"
                        className="form-control form-control-lg fs-7"
                        name="confirm_password"
                        id="confirm_password"
                        placeholder="Confirm New Password"
                        autoComplete="current-password"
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
                        loading={resetPasswordLoading}
                        onClick={() => handlePasswordReset()}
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
