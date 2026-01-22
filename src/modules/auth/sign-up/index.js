import { LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Col, Flex, Form, Input, message, Row } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import { MakeApiCall } from "../../../apis";
import {
  DefaultAdminPage,
  DefaultUserPage,
  secondaryColor,
  Types,
} from "../../../config";
import { setData } from "../../../redux/actions";
import { Wrapper } from "../sign-in/style";
const WrapperSignIn = styled.div`
  height: 100%;
  .fadeInDown {
    -webkit-animation-name: fadeInDown;
    animation-name: fadeInDown;
    -webkit-animation-duration: 1s;
    animation-duration: 1s;
    -webkit-animation-fill-mode: both;
    animation-fill-mode: both;
  }
  @-webkit-keyframes fadeInDown {
    0% {
      opacity: 0;
      -webkit-transform: translate3d(0, -100%, 0);
      transform: translate3d(0, -100%, 0);
    }
    100% {
      opacity: 1;
      -webkit-transform: none;
      transform: none;
    }
  }
  @keyframes fadeInDown {
    0% {
      opacity: 0;
      -webkit-transform: translate3d(0, -100%, 0);
      transform: translate3d(0, -100%, 0);
    }
    100% {
      opacity: 1;
      -webkit-transform: none;
      transform: none;
    }
  }
  .login {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    background-image: linear-gradient(
        135deg,
        transparent 0%,
        transparent 26%,
        rgba(19, 135, 203, 0.6) 26%,
        rgba(19, 135, 203, 0.6) 72%,
        transparent 72%,
        transparent 82%,
        rgba(6, 156, 244, 0.6) 82%,
        rgba(6, 156, 244, 0.6) 100%
      ),
      linear-gradient(
        45deg,
        transparent 0%,
        transparent 4%,
        rgb(19, 135, 203) 4%,
        rgb(19, 135, 203) 22%,
        rgb(45, 92, 120) 22%,
        rgb(45, 92, 120) 60%,
        transparent 60%,
        transparent 100%
      ),
      linear-gradient(90deg, rgb(255, 255, 255), rgb(255, 255, 255));
    position: relative;
  }

  .login_box {
    max-width: 400px;
    width: 100%;
    background-color: #fff;
    border-radius: 0.75rem;
    display: flex;
    flex-direction: column;
    border: 1px solid #f1f1f4;
    box-shadow: rgba(17, 12, 46, 0.15) 0px 48px 100px 0px;
    padding: 2.5rem;
    .text-gray-500 {
      color: #78829d;
      font-size: 0.8125rem;
      line-height: 1.125rem;
      margin-inline-end: 0.375rem;
      text-align: center;
      margin-bottom: 1.3rem;
    }
    .fw-bolder {
      text-align: center;
      margin-bottom: 1rem;

      color: #071437;
      font-size: 1.125rem;
      font-weight: 600;
    }
  }
  .sign-up-link {
    span {
      color: #78829d;
      font-size: 0.8125rem;
      line-height: 1.125rem;
      margin-inline-end: 0.375rem;
    }
    a {
      color: #1b84ff;
      font-size: 0.8125rem;
      text-decoration: inherit;
    }
  }
`;

const findRoutes = {
  admin: DefaultAdminPage,
  user: DefaultUserPage,
};

export default function SignUp() {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState("registration");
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

  const onFinish = async (values) => {
    const data = {
      first_name: values?.first_name,
      last_name: values?.last_name,
      email: values?.email,
      password: values?.password,
      email_verify: 1,
    };
    const response = await MakeApiCall("signup", "post", data);

    if (response?.status === true) {
      navigate("/sign-in");
      message.success(t('signUp.registrationSuccess', 'Registration successful!'));
      // handleLogin(response);
      setSubmitLoading(false);
    } else {
      setSubmitLoading(false);
      message.destroy();
      message.error(response?.message);
    }
  };

  const handleRegistrationNext = async (values) => {
    setSubmitLoading(true);
    setRegistrationData(values);
    const response = await MakeApiCall("send-verification-email", "post", {
      first_name: values?.first_name,
      last_name: values?.last_name,
      email: values?.email,
    });

    if (response?.status === true) {
      setSubmitLoading(false);
      console.log(response, "otp-sent-response");
      message.success(t('signUp.otpSentSuccess', 'OTP sent successfully!'));
      setCurrentStep("otp");
    } else {
      setSubmitLoading(false);
      message.destroy();
      message.error(response?.message);
    }
  };

  const handleOtpSubmit = async (values) => {
    setSubmitLoading(true);

    const verifyOtpResponse = await MakeApiCall("verify-otp", "post", {
      email: registrationData?.email,
      otp: values?.otp,
    });

    if (verifyOtpResponse?.status === true) {
      console.log(verifyOtpResponse, "otp-verify-response");
      console.log(registrationData, "registrationData");
      // If OTP is verified, proceed with signup
      onFinish(registrationData);
    } else {
      message.error(verifyOtpResponse?.message);
      setSubmitLoading(false);
    }
  };

  const renderRegistrationForm = () => (
    <Form
      form={form}
      onFinish={handleRegistrationNext}
      layout="vertical"
      style={{ paddingInline: "20px", width: "100%" }}
    >
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="first_name"
            rules={[{ required: true, message: t('signUp.nameRequired', 'Please input your name!') }]}
          >
            <Input
              style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
              size="large"
              placeholder={t('signUp.firstName', 'First Name')}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="last_name"
            rules={[{ required: true, message: t('signUp.nameRequired', 'Please input your name!') }]}
          >
            <Input
              style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
              size="large"
              placeholder={t('signUp.lastName', 'Last Name')}
            />
          </Form.Item>
        </Col>
      </Row>

      {/* <Form.Item
        name="first_name"
        rules={[{ required: true, message: "Please input your name!" }]}
      >
        <Input
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          size="large"
          placeholder="First Name"
        />
      </Form.Item>

      <Form.Item
        name="last_name"
        rules={[{ required: true, message: "Please input your name!" }]}
      >
        <Input
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          size="large"
          placeholder="Last Name"
        />
      </Form.Item> */}

      <Form.Item
        name="email"
        rules={[
          { type: "email", message: t('signUp.emailInvalid', 'Invalid email format!') },
          { required: true, message: t('signUp.emailRequired', 'Please input your email!') },
        ]}
      >
        <Input
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          size="large"
          placeholder={t('signUp.email', 'Email')}
        />
      </Form.Item>

      <Form.Item
        name="password"
        rules={[{ required: true, message: t('signUp.passwordRequired', 'Please input your password!') }]}
      >
        <Input.Password
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          size="large"
          placeholder={t('signUp.password', 'Password')}
        />
      </Form.Item>

      <Form.Item
        name="confirm_password"
        dependencies={["password"]}
        rules={[
          { required: true, message: t('signUp.confirmPasswordRequired', 'Please confirm your password!') },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("password") === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error(t('signUp.passwordMismatch', "Passwords don't match!")));
            },
          }),
        ]}
      >
        <Input.Password
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          size="large"
          placeholder={t('signUp.confirmPassword', 'Confirm Password')}
        />
      </Form.Item>

      <Form.Item>
        <Button
          style={{ borderRadius: 10, fontSize: "14px", height: "50px" }}
          type="primary"
          loading={submitLoading}
          size="large"
          htmlType="submit"
          block
        >
          {t('signUp.submit', 'Submit')}
        </Button>
      </Form.Item>
    </Form>
  );

  const renderOtpForm = () => (
    <Form
      form={form}
      onFinish={handleOtpSubmit}
      layout="vertical"
      style={{ paddingInline: "20px", width: "100%" }}
    >
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <h1
          style={{
            color: "#212529",
            marginBottom: "8px",
            fontSize: "24px",
            fontWeight: 500,
          }}
        >
          {t('signUp.enterOtp', 'Enter Your OTP')}
        </h1>
        <div style={{ color: "#6c757d", fontSize: "14px" }}>
          {t('signUp.otpSentTo', "We've sent a OTP to")} {registrationData?.email}
        </div>
      </div>

      <Form.Item
        name="otp"
        rules={[{ required: true, message: t('signUp.otpRequired', 'Please input the OTP!') }]}
      >
        <Input
          style={{ borderRadius: 10, fontSize: "14px", height: "60px" }}
          size="large"
          placeholder={t('signUp.enterOtpPlaceholder', 'Enter OTP')}
        />
      </Form.Item>

      <Form.Item>
        <Button
          style={{ borderRadius: 10, fontSize: "14px", height: "50px" }}
          type="primary"
          loading={submitLoading}
          size="large"
          htmlType="submit"
          block
        >
          {t('signUp.verifyOtp', 'Verify OTP')}
        </Button>
      </Form.Item>

      {/* <Button
        type="link"
        onClick={() => setCurrentStep("registration")}
        style={{ width: "100%", marginTop: "10px" }}
      >
        Back to Registration
      </Button> */}
    </Form>
  );

  return (
    <Wrapper>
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
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", // Added a subtle shadow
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
                {currentStep === "registration" && (
                  <>
                    <div style={{ textAlign: "center", marginBottom: "20px" }}>
                      <h1
                        style={{
                          color: "#212529",
                          marginBottom: "8px",
                          fontSize: "24px",
                          fontWeight: 500,
                        }}
                      >
                        {t('signUp.title', 'Sign Up for an Account')}
                      </h1>
                      <div
                        style={{
                          color: "#6c757d",
                          fontWeight: 500,
                          fontSize: "16px",
                        }}
                      >
                        {t('signUp.subtitle', 'Create a new account')}
                      </div>
                    </div>
                    {renderRegistrationForm()}
                  </>
                )}
                {currentStep === "otp" && renderOtpForm()}
              </div>
              <Flex justify="center" style={{ paddingBottom: "8px" }}>
                <Flex style={{ margin: "0" }}>
                  <span
                    style={{
                      color: "#6c757d",
                      fontWeight: "500",
                      fontSize: "16px",
                      marginInlineEnd: "4px",
                    }}
                  >
                    {t('signUp.alreadyMember', 'Already a Member?')}
                  </span>
                  <Link
                    to="/sign-in"
                    style={{
                      color: "#212529",
                      fontWeight: "500",
                      fontSize: "16px",
                    }}
                  >
                    {t('signUp.signIn', 'Sign In')}
                  </Link>
                </Flex>
              </Flex>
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
