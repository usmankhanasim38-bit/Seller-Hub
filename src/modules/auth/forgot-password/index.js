import { LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Col, Flex, Form, Input, message, Row } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { MakeApiCall } from "../../../apis";
import {
  DefaultAdminPage,
  DefaultUserPage,
  secondaryColor,
  Types,
} from "../../../config";
import { setData } from "../../../redux/actions";
import { Wrapper } from "../sign-in/style";

const findRoutes = {
  admin: DefaultAdminPage,
  user: DefaultUserPage,
};

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState("password");
  const [email, setEmail] = useState("");

  const [registrationData, setRegistrationData] = useState(null);
  const [otpVerifyLoading, setOtpVerifyLoading] = useState(false);

  const handleLogin = (data) => {
    const type = Types?.[data?.data?.user_data?.user_type];
    const obj = {
      user: data?.data,
      loginType: type,
      token: data?.data?.auth_token_data?.access_token,
    };
    dispatch(setData(obj));
    navigate(findRoutes?.[type]);
  };

  useEffect(() => {
    if (Object.keys(user)?.length !== 0) {
      setLoading(false);
      navigate(findRoutes?.[user.loginType]);
    }
    return () => {};
  }, []);

  const [token, setToken] = useState("");
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const extractedToken = params.get("token");

    if (extractedToken) {
      setCurrentStep("password");
      setToken(extractedToken);

      params.delete("token");
    } else {
      setCurrentStep("email");
    }
  }, [location]);

  const handleEmailSubmit = async (values) => {
    console.log(values, "values");
    setSubmitLoading(true);
    setRegistrationData(values);
    const response = await MakeApiCall("forgot-password", "post", {
      email: values?.email,
    });

    if (response?.status === true) {
      setSubmitLoading(false);
      message.success(response?.message);
      form.resetFields();
      //   setCurrentStep("otp");
    } else {
      setSubmitLoading(false);
      message.destroy();
      message.error(response?.message);
    }
  };

  const handlePasswordReset = async (values) => {
    console.log(values, "values");
    setSubmitLoading(true);
    const response = await MakeApiCall(`reset-password?token=${token}`, "put", {
      password: values?.password,
      confirm_password: values?.confirm_password,
    });

    if (response?.status === true) {
      setSubmitLoading(false);
      message.success(response?.message);
      navigate("/sign-in");
    } else {
      setSubmitLoading(false);
      message.destroy();
      message.error(response?.message);
    }
  };

  const renderEmailStep = () => (
    <Form
      form={form}
      onFinish={handleEmailSubmit}
      layout="vertical"
      style={{ paddingInline: "20px", width: "100%" }}
    >
      <Form.Item
        name="email"
        rules={[
          { required: true, message: t('forgotPassword.emailRequired', 'Please input your email!') },
          { type: "email", message: t('forgotPassword.emailInvalid', 'Please enter a valid email!') },
        ]}
      >
        <Input
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          placeholder={t('forgotPassword.email', 'Email')}
          size="large"
        />
      </Form.Item>

      <Form.Item>
        <Button
          style={{
            borderRadius: 10,
            fontSize: "14px",
            height: "50px",
            marginTop: "20px",
          }}
          type="primary"
          htmlType="submit"
          size="large"
          block
        >
          {t('forgotPassword.sendResetLink', 'Send Reset Link')}
        </Button>
      </Form.Item>
    </Form>
  );

  const renderPasswordStep = () => (
    <Form
      layout="vertical"
      style={{ paddingInline: "20px", width: "100%" }}
      form={form}
      onFinish={handlePasswordReset}
    >
      <Form.Item
        name="password"
        rules={[
          { required: true, message: t('forgotPassword.passwordRequired', 'Please input your new password!') },
          { min: 8, message: t('forgotPassword.passwordMinLength', 'Password must be at least 8 characters!') },
        ]}
      >
        <Input.Password
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          placeholder={t('forgotPassword.newPassword', 'New Password')}
          size="large"
        />
      </Form.Item>

      <Form.Item
        name="confirm_password"
        dependencies={["password"]}
        rules={[
          { required: true, message: t('forgotPassword.confirmPasswordRequired', 'Please confirm your password!') },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("password") === value) {
                return Promise.resolve();
              }
              return Promise.reject(t('forgotPassword.passwordMismatch', 'Passwords do not match!'));
            },
          }),
        ]}
      >
        <Input.Password
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          placeholder={t('forgotPassword.confirmPassword', 'Confirm Password')}
          size="large"
        />
      </Form.Item>

      <Form.Item>
        <Button
          style={{ borderRadius: 10, fontSize: "14px", height: "50px" }}
          type="primary"
          htmlType="submit"
          size="large"
          block
        >
          {t('forgotPassword.resetPasswordButton', 'Reset Password')}
        </Button>
      </Form.Item>
    </Form>
  );

  return (
    <Wrapper>
      {" "}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          height: "100%",
          backgroundColor: "#ededed",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: "0 0 50%",
            alignItems: "center",
            padding: "10px",
            margin: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              maxWidth: "450px",
              padding: "15px",
              paddingTop: "13px",
              borderRadius: "20px",
              backgroundColor: "#fff",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
              marginTop: "20px",
            }}
            className="fadeInDown"
          >
            <div
              style={{
                paddingTop: "0px !important",
                width: "100%",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <img
                  alt="Logo"
                  src="../../assets/logo-icon.png"
                  style={{ width: "100px" }}
                />
              </div>

              <div style={{ padding: "16px" }}>
                <div style={{ textAlign: "center", marginBottom: "20px" }}>
                  <h1
                    style={{
                      color: "#212529",
                      marginBottom: "8px",
                      fontSize: "24px",
                      fontWeight: 500,
                    }}
                  >
                    {t('forgotPassword.title', 'Forgot Password')}
                  </h1>
                  <div
                    style={{
                      color: "#6c757d",
                      fontWeight: 500,
                      fontSize: "16px",
                    }}
                  >
                    {currentStep === "email"
                      ? t('forgotPassword.emailSubtitle', 'Enter your email to reset password')
                      : t('forgotPassword.passwordSubtitle', 'Enter your new password')}
                  </div>
                </div>

                {currentStep === "email"
                  ? renderEmailStep()
                  : renderPasswordStep()}
              </div>

              <div style={{ textAlign: "center", paddingBottom: "8px" }}>
                <span
                  style={{
                    color: "#6c757d",
                    fontWeight: "500",
                    fontSize: "16px",
                    marginInlineEnd: "4px",
                  }}
                >
                  {t('forgotPassword.rememberPassword', 'Remember your password?')}
                </span>
                <Link
                  to="/sign-in"
                  style={{
                    color: "#212529",
                    fontWeight: "500",
                    fontSize: "16px",
                  }}
                >
                  {t('forgotPassword.signIn', 'Sign In')}
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div
          style={{
            flex: "0 0 50%",
            backgroundImage: "url(../../assets/bew-bg.png)",
            backgroundSize: "contain",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right",
          }}
        />
      </div>
    </Wrapper>
  );
}
