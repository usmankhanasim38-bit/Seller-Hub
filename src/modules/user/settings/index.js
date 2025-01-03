import React, { useState } from "react";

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

import { Wrapper } from "./style";

const { Panel } = Collapse;

function Settings() {
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);

  const handleCancelEmail = () => setIsEditingEmail(false);
  const handleCancelPassword = () => setIsEditingPassword(false);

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
  return (
    <Wrapper>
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
                >
                  Save Changes
                </Button>
              </>,
            ]}
          >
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
                      <Input
                        size="large"
                        placeholder="First name"
                        defaultValue="Max"
                      />
                    </Form.Item>
                  </Col>

                  <Col span={12} className="">
                    <Form.Item
                      name="lname"
                      rules={[
                        { required: true, message: "Last name is required" },
                      ]}
                    >
                      <Input
                        size="large"
                        placeholder="Last name"
                        defaultValue="Smith"
                      />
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
                        { required: true, message: "Please enter your email!" },
                        {
                          type: "email",
                          message: "Please enter a valid email!",
                        },
                      ]}
                    >
                      <Input
                        size="large"
                        placeholder="Email"
                        defaultValue="max@gmail.com"
                      />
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
                      <Input
                        size="large"
                        placeholder="Phone number"
                        defaultValue="+1 252 000 1129"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Row>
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
                    max@gmail.com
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

      {/* <div class="row gy-7 g-xl-7">
                                        <div class="col-xl-6 ">
                                            <div class="card card-flush h-lg-100 mb-5 mb-xl-0">
                                                <div class="card-header border-0 cursor-pointer" role="button"
                                                    data-bs-toggle="collapse" data-bs-target="#kt_account_profile_details"
                                                    aria-expanded="true" aria-controls="kt_account_profile_details">
                                                    <div class="card-title m-0">
                                                        <h3 class="fw-bold m-0 gotham_black">Profile Details</h3>
                                                    </div>
                                                </div>
            
                                                <div id="kt_account_settings_profile_details" class="collapse show">
                                                    <form id="kt_account_profile_details_form" class="form">
                                                        <div class="card-body border-top border-top-dashed p-9">
                                                            <div class="row mb-6">
                                                                <label
                                                                    class="col-lg-4 col-form-label fw-bold fs-6 got">Avatar</label>
            
                                                                <div class="col-lg-8">
                                                                    
                                                                    <div class="image-input image-input-outline"
                                                                        data-kt-image-input="true"
                                                                        style="background-image: url(assets/media/avatars/blank.png)">
                                                                        <div class="image-input-wrapper w-125px h-125px" style="background-image: url(assets/media/avatars/300-11.jpg)">
                                                                        </div>
            
                                                                        <label
                                                                            class="btn btn-icon btn-circle btn-active-color-primary w-25px h-25px bg-body shadow"
                                                                            data-kt-image-input-action="change"
                                                                            data-bs-toggle="tooltip" title="Change avatar">
                                                                            <i class="bi bi-pencil-fill fs-7"></i>
            
                                                                            <input type="file" name="avatar"
                                                                                accept=".png, .jpg, .jpeg" />
                                                                            <input type="hidden" name="avatar_remove" />
                                                                        </label>
            
                                                                        <span
                                                                            class="btn btn-icon btn-circle btn-active-color-primary w-25px h-25px bg-body shadow"
                                                                            data-kt-image-input-action="cancel"
                                                                            data-bs-toggle="tooltip" title="Cancel avatar">
                                                                            <i class="bi bi-x fs-2"></i>
                                                                        </span>
                                                                        <span
                                                                            class="btn btn-icon btn-circle btn-active-color-primary w-25px h-25px bg-body shadow"
                                                                            data-kt-image-input-action="remove"
                                                                            data-bs-toggle="tooltip" title="Remove avatar">
                                                                            <i class="bi bi-x fs-2"></i>
                                                                        </span>
                                                                    </div>
                                                                    <div class="form-text mt-5">Allowed file types: png, jpg, jpeg.
                                                                    </div>
                                                                </div>
                                                            </div>
            
                                                            <div class="row mb-6">
                                                                <label
                                                                    class="col-lg-4 col-form-label required fw-bold fs-6">Full
                                                                    Name</label>
            
                                                                <div class="col-lg-8">
                                                                    
                                                                    <div class="row">
                                                                        <div class="col-lg-6 fv-row">
                                                                            <input type="text" name="fname"
                                                                                class="form-control  mb-3 mb-lg-0"
                                                                                placeholder="First name" value="Max" />
                                                                        </div>
            
                                                                        <div class="col-lg-6 fv-row">
                                                                            <input type="text" name="lname"
                                                                                class="form-control "
                                                                                placeholder="Last name" value="Smith" />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
            
                                                            <div class="row mb-6">
                                                                <label
                                                                    class="col-lg-4 col-form-label required fw-bold fs-6">Email Address</label>
            
                                                                <div class="col-lg-8 fv-row">
                                                                    <input type="text" name="company"
                                                                        class="form-control "
                                                                        placeholder="Email" value="max@gmail.com" />
                                                                </div>
                                                            </div>
            
                                                            <div class="row mb-6">
                                                                <label class="col-lg-4 col-form-label fw-bold fs-6">
                                                                    <span class="required">Contact Phone</span>
            
                                                                    <i class="fas fa-exclamation-circle ms-1 fs-7"
                                                                        data-bs-toggle="tooltip"
                                                                        title="Phone number must be active"></i>
                                                                </label>
            
                                                                <div class="col-lg-8 fv-row">
                                                                    <input type="tel" name="phone"
                                                                        class="form-control "
                                                                        placeholder="Phone number" value="+1 252 000 1129" />
                                                                </div>
                                                            </div>
                                                        </div>
            
                                                        <div class="card-footer d-flex justify-content-end py-6 px-9 border-top border-top-dashed">
                                                            <button type="reset"
                                                                class="btn btn-light text-gray-800 me-2 fs-7">Discard</button>
            
                                                            <button type="submit" class="btn btn-dark  fs-7"
                                                                id="kt_account_profile_details_submit">Save Changes</button>
                                                        </div>
                                                    </form>
                                                </div>
                                            </div>
                                            
                                        </div>
                                        <div class="col-xl-6 ">
                                            
                                            <div class="card card-flush h-lg-100 mb-5 mb-xl-5">
                                                <div class="card-header border-0 cursor-pointer" role="button"
                                                    data-bs-toggle="collapse" data-bs-target="#kt_account_signin_method">
                                                    <div class="card-title m-0">
                                                        <h3 class="fw-bold m-0 gotham_black">Sign-in Method</h3>
                                                    </div>
                                                </div>
            
                                                <div id="kt_account_settings_signin_method" class="collapse show">
                                                    <div class="card-body border-top border-top-dashed p-9">
                                                        <div class="d-flex flex-wrap align-items-center">
                                                            <div id="kt_signin_email">
                                                                <div class="fs-7 text-gray-800 fw-bold mb-1">Email Address</div>
                                                                <div class="fw-semibold fs-6 text-gray-800">max@gmail.com
            
                                                                </div>
                                                            </div>
            
                                                            <div id="kt_signin_email_edit" class="flex-row-fluid d-none">
                                                                <form id="kt_signin_change_email" class="form"
                                                                    novalidate="novalidate">
                                                                    <div class="row mb-6">
                                                                        <div class="col-lg-6 mb-4 mb-lg-0">
                                                                            <div class="fv-row mb-0">
                                                                                <label for="emailaddress"
                                                                                    class="form-label fs-6 fw-bold mb-3">Enter
                                                                                    New Email Address</label>
                                                                                <input type="email"
                                                                                    class="form-control form-control-lg fs-7"
                                                                                    id="emailaddress"
                                                                                    placeholder="Email Address"
                                                                                    name="emailaddress"
                                                                                    value="max@gmail.com
            " />
                                                                            </div>
                                                                        </div>
                                                                        <div class="col-lg-6">
                                                                            <div class="fv-row mb-0">
                                                                                <label for="confirmemailpassword"
                                                                                    class="form-label fs-6 fw-bold mb-3">Confirm
                                                                                    Password</label>
                                                                                <input type="password"
                                                                                    class="form-control form-control-lg fs-7"
                                                                                    name="confirmemailpassword"
                                                                                    id="confirmemailpassword" />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div class="d-flex">
                                                                        <button id="kt_signin_submit" type="button"
                                                                            class="btn btn-dark  me-2 px-6 fs-7">Update
                                                                            Email</button>
                                                                        <button id="kt_signin_cancel" type="button"
                                                                            class="btn btn-light btn-active-light-dark px-6 fs-7">Cancel</button>
                                                                    </div>
                                                                </form>
                                                            </div>
            
                                                            <div id="kt_signin_email_button" class="ms-auto">
                                                                <button class="btn btn-light btn-active-light-dark fs-7">Change
                                                                    Email</button>
                                                            </div>
                                                        </div>
                                                        <div class="separator separator-dashed my-6"></div>
                                                        <div class="d-flex flex-wrap align-items-center mb-10">
                                                            <div id="kt_signin_password">
                                                                <div class="fs-7 text-gray-800 fw-bold mb-1">Password</div>
                                                                <div class="fw-semibold fs-6 text-gray-800">************</div>
                                                            </div>
            
                                                            <div id="kt_signin_password_edit" class="flex-row-fluid d-none">
                                                                <form id="kt_signin_change_password" class="form"
                                                                    novalidate="novalidate">
                                                                    <div class="row mb-1">
                                                                        <div class="col-lg-4">
                                                                            <div class="fv-row mb-0">
                                                                                <label for="currentpassword"
                                                                                    class="form-label fs-6 fw-bold mb-3">Current
                                                                                    Password</label>
                                                                                <input type="password"
                                                                                    class="form-control form-control-lg "
                                                                                    name="currentpassword"
                                                                                    id="currentpassword" />
                                                                            </div>
                                                                        </div>
            
                                                                        <div class="col-lg-4">
                                                                            <div class="fv-row mb-0">
                                                                                <label for="newpassword"
                                                                                    class="form-label fs-6 fw-bold mb-3">New
                                                                                    Password</label>
                                                                                <input type="password"
                                                                                    class="form-control form-control-lg "
                                                                                    name="newpassword" id="newpassword" />
                                                                            </div>
                                                                        </div>
            
                                                                        <div class="col-lg-4">
                                                                            <div class="fv-row mb-0">
                                                                                <label for="confirmpassword"
                                                                                    class="form-label fs-6 fw-bold mb-3">Confirm
                                                                                    New Password</label>
                                                                                <input type="password"
                                                                                    class="form-control form-control-lg "
                                                                                    name="confirmpassword"
                                                                                    id="confirmpassword" />
                                                                            </div>
                                                                        </div>
                                                                    </div>
            
                                                                    <div class="form-text mb-5">Password must be at least 8
                                                                        character and contain symbols</div>
            
                                                                    <div class="d-flex">
                                                                        <button id="kt_password_submit" type="button"
                                                                            class="btn btn-dark me-2 px-6 fs-7">Update
                                                                            Password</button>
                                                                        <button id="kt_password_cancel" type="button"
                                                                            class="btn btn-light btn-active-light-dark px-6 fs-7">Cancel</button>
                                                                    </div>
                                                                </form>
                                                            </div>
                                                            <div id="kt_signin_password_button" class="ms-auto">
                                                                <button class="btn btn-light btn-active-light-dark fs-7">Reset
                                                                    Password</button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div> */}
    </Wrapper>
  );
}

export default Settings;
