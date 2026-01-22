import { Button, Form, Input, message, Flex } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { MakeApiCall } from "../../../apis";
import {
  DefaultAdminPage,
  DefaultUserPage,
  primaryColor,
  secondaryColor,
  thirdColor,
  Types,
} from "../../../config";
import { setData } from "../../../redux/actions";
import { Wrapper } from "./style";

const findRoutes = {
  admin: DefaultAdminPage,
  user: DefaultUserPage,
};

export default function SignIn() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleLogin = (data) => {
    const enteredOtp = otp.join(""); // Combine the OTP array into a string
    if (enteredOtp === correctOTP) {
      message.success(t('otp.verificationSuccess', 'OTP verified successfully!'));
    } else {
      message.success(t('otp.verificationSuccess', 'OTP verified successfully!'));
    }

    const type = Types?.[data?.data?.user_data?.user_type];
    const obj = {
      user: data?.data,
      loginType: type,
      token: data?.data?.auth_token_data?.access_token,
    };

    console.log(obj, findRoutes?.[type], "obj");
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
    setSubmitLoading(true);
    const response = await MakeApiCall("login", "post", { ...values });
    const response_ = {
      code: 200,
      status: true,
      message: "User data found.",
      data: {
        auth_token_data: {
          access_token:
            "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiIiLCJhdWQiOiIiLCJqdGkiOiIiLCJpYXQiOjE3Mjk4MzE2NzguNzM1MjA3LCJleHAiOjE3Mjk4MzU1NzguNzM1MjA3LCJ1aWQiOjF9.qRaVxLYypw1Wo1Ku_9jhpCfvlKiybng94v1aKBf0Cgg",
          expire_in: 1729835578,
        },
        user_data: {
          id: 1,
          rds_credential_id: null,
          server_credential_id: null,
          parent: 0,
          name: "Admin",
          first_name: null,
          last_name: null,
          seller_name: "",
          seller_id: null,
          user_type: 1,
          email: "admin@gmail.com",
          photo: null,
          db_name: null,
          contact_no: null,
          address: null,
          city: null,
          country: null,
          postal_code: null,
          company_registration_number: null,
          company_name: null,
          invoice_number: null,
          status: 1,
          pending_reports: 0,
          user_status: 0,
          amazon_advertising_client_id: null,
          amazon_advertising_client_secret: null,
          amazon_advertising_return_url: null,
          amazon_advertising_response: null,
          amazon_advertising_access_token: null,
          amazon_advertising_refresh_token: null,
          amazon_advertising_region: null,
          amazon_advertising_access_token_expiry: null,
          amazon_advertising_token_type: null,
          created_at: 1724757649,
          updated_at: 1724757649,
          deleted_at: null,
          deleted_by: null,
        },
      },
      error: [],
    };
    if (response_?.status === true) {
      handleLogin(response_);
      setSubmitLoading(false);
    } else {
      setSubmitLoading(false);
      message.destroy();
      message.error(response_?.message);
    }
  };

  const [otp, setOtp] = useState(["", "", "", ""]);
  const correctOTP = "1234"; // Predefined OTP for matching

  const handleChange = (value, index) => {
    const updatedOtp = [...otp];
    updatedOtp[index] = value.slice(-1); // Keep only the last digit
    setOtp(updatedOtp);

    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSubmit = () => {};

  return (
    <Wrapper className="fadeIn">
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
              paddingTop: "10px",
              borderRadius: "20px",
              backgroundColor: "#fff",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
              marginTop: "20px",
            }}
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
              <Form
                name="signin"
                style={{ padding: "20px" }}
                initialValues={{ remember: true }}
                onFinish={onFinish}
              >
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
                      {t('otp.title', 'OTP Verification')}
                    </h1>
                    <div
                      style={{
                        color: "#6c757d",
                        fontWeight: 500,
                        fontSize: "16px",
                      }}
                    >
                      {t('otp.subtitle', 'A OTP Password has been sent to')} <b>pd@gmail.com</b>
                    </div>
                  </div>
                  <Form.Item label="" required>
                    <div
                      style={{
                        display: "flex",
                        gap: "25px",
                        justifyContent: "center",
                      }}
                    >
                      {otp.map((digit, index) => (
                        <Input
                          style={{
                            height: "50px",
                            textAlign: "center",
                            fontSize: "16px",
                            width: "50px",
                          }}
                          key={index}
                          id={`otp-${index}`}
                          value={digit}
                          maxLength={1}
                          onChange={(e) => handleChange(e.target.value, index)}
                          onKeyDown={(e) => handleKeyDown(e, index)}
                        />
                      ))}
                    </div>
                  </Form.Item>
                  <div>
                    <Form.Item>
                      <Button
                        style={{
                          marginTop: "10px",
                          backgroundColor: secondaryColor,
                          color: "#FFF",
                          fontSize: "15px",
                          border: "none",
                          height: "50px",
                        }}
                        loading={submitLoading}
                        size="large"
                        htmlType="submit"
                        block
                      >
                        {t('otp.verifyButton', 'Verify OTP')}
                      </Button>
                    </Form.Item>
                  </div>
                </div>
                <Flex justify="center" style={{ margin: "0px", width: "100%" }}>
                  <Link
                    to="/sign-in"
                    style={{
                      color: "#212529",
                      fontWeight: "500",
                      fontSize: "16px",
                      textDecoration: "none",
                    }}
                  >
                    {t('otp.resendOtp', 'Resend OTP?')}
                  </Link>
                </Flex>

                <Flex
                  justify="center"
                  style={{ paddingTop: "8px", marginTop: "16px" }}
                >
                  <Flex
                    style={{
                      margin: "0",
                      width: "100%",
                      justifyContent: "center",
                    }}
                  >
                    <span
                      style={{
                        color: "#6c757d",
                        fontWeight: "500",
                        fontSize: "16px",
                        marginInlineEnd: "4px",
                      }}
                    >
                      {t('otp.backToSignIn', 'Back to sign in?')}
                    </span>
                    <Link
                      to="/sign-in"
                      style={{
                        color: "#212529",
                        fontWeight: "500",
                        fontSize: "16px",
                      }}
                    >
                      {t('otp.signIn', 'Sign In')}
                    </Link>
                  </Flex>
                </Flex>
              </Form>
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
