import { Button, Form, Input, message, Flex } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Wrapper } from "./style";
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

const findRoutes = {
  admin: DefaultAdminPage,
  user: DefaultUserPage,
};

export default function SignIn() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleLogin = (data) => {
    const type = Types?.[data?.data?.user_data?.user_type];

    const obj = {
      user: data?.data,
      loginType: type,
      token: data?.data?.auth_token,
      seller_type: "seller",
    };

    // dispatch(setData(obj));
    // navigate("/otp");
    dispatch(setData(obj));
    navigate(findRoutes?.[type]);
  };

  useEffect(() => {
    if (Object.keys(user)?.length !== 0) {
      setLoading(false);
      // navigate('/otp');
    }
    return () => {};
  }, []);

  const onFinish = async (values) => {
    setSubmitLoading(true);
    const response = await MakeApiCall("login", "post", { ...values });
    // const response_ = {
    //   code: 200,
    //   status: true,
    //   message: "User data found.",
    //   data: {
    //     auth_token_data: {
    //       access_token:
    //         "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiIiLCJhdWQiOiIiLCJqdGkiOiIiLCJpYXQiOjE3Mjk4MzE2NzguNzM1MjA3LCJleHAiOjE3Mjk4MzU1NzguNzM1MjA3LCJ1aWQiOjF9.qRaVxLYypw1Wo1Ku_9jhpCfvlKiybng94v1aKBf0Cgg",
    //       expire_in: 1729835578,
    //     },
    //     user_data: {
    //       id: 1,
    //       rds_credential_id: null,
    //       server_credential_id: null,
    //       parent: 0,
    //       name: "Admin",
    //       first_name: null,
    //       last_name: null,
    //       seller_name: "",
    //       seller_id: null,
    //       user_type: 1,
    //       email: "admin@gmail.com",
    //       photo: null,
    //       db_name: null,
    //       contact_no: null,
    //       address: null,
    //       city: null,
    //       country: null,
    //       postal_code: null,
    //       company_registration_number: null,
    //       company_name: null,
    //       invoice_number: null,
    //       status: 1,
    //       pending_reports: 0,
    //       user_status: 0,
    //       amazon_advertising_client_id: null,
    //       amazon_advertising_client_secret: null,
    //       amazon_advertising_return_url: null,
    //       amazon_advertising_response: null,
    //       amazon_advertising_access_token: null,
    //       amazon_advertising_refresh_token: null,
    //       amazon_advertising_region: null,
    //       amazon_advertising_access_token_expiry: null,
    //       amazon_advertising_token_type: null,
    //       created_at: 1724757649,
    //       updated_at: 1724757649,
    //       deleted_at: null,
    //       deleted_by: null,
    //     },
    //   },
    //   error: [],
    // };
    if (response?.status === true) {
      console.log("response", response);
      handleLogin(response);
      setSubmitLoading(false);
    } else {
      setSubmitLoading(false);
      message.destroy();
      message.error(response?.message);
    }
  };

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
              marginTop: "20px", // Added top margin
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
              <Form
                name="signin"
                style={{ width: "100%", padding: "20px" }}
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
                      Sign In to your account
                    </h1>
                    <div
                      style={{
                        color: "#6c757d",
                        fontWeight: 500,
                        fontSize: "16px",
                      }}
                    >
                      Enter your credentials to view all insights
                    </div>
                  </div>
                  <Form.Item
                    name="username"
                    rules={[
                      {
                        required: true,
                        message: "Please enter your email or phone number!",
                      },
                    ]}
                  >
                    <Input
                      style={{
                        borderRadius: 10,
                        fontSize: "14px",
                        height: "60px",
                      }}
                      size="large"
                      placeholder="Email / Phone number"
                    />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    rules={[
                      {
                        required: true,
                        message: "Please input your password!",
                      },
                    ]}
                  >
                    <Input.Password
                      style={{
                        borderRadius: 10,
                        fontSize: "14px",
                        height: "60px",
                      }}
                      size="large"
                      placeholder="Password"
                    />
                  </Form.Item>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      alignItems: "center",
                      fontSize: "16px",
                      marginBottom: "0",
                    }}
                  >
                    <div />
                    <Link
                      to="/seller-reset-password"
                      style={{
                        color: "#212529",
                        textDecoration: "none",
                        marginLeft: "auto",
                      }}
                      className="head-subtitle"
                    >
                      Forgot Password?
                    </Link>
                  </div>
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
                        Sign In
                      </Button>
                    </Form.Item>
                  </div>
                </div>
                <Flex justify="center">
                  <Flex style={{ margin: "0" }}>
                    <span
                      style={{
                        color: "#6c757d",
                        fontWeight: "500",
                        fontSize: "16px",
                        marginRight: "4px",
                      }}
                    >
                      Not a Member yet?
                    </span>
                    <Link
                      to="/sign-up"
                      style={{
                        color: "#212529",
                        fontWeight: "500",
                        fontSize: "16px",
                        textDecoration: "none",
                      }}
                    >
                      Sign Up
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
