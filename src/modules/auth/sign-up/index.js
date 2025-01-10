import { LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Flex, Form, Input, message } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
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
  const [form] = Form.useForm();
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
    setSubmitLoading(true);
    const response = await MakeApiCall("sign-up", "post", {
      ...values,
      user_type: 2,
    });

    if (response?.status === true) {
      // return;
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
              <Form
                form={form}
                name="register"
                onFinish={onFinish}
                scrollToFirstError
                layout="vertical"
                style={{ padding: "20px", width: "100%" }}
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
                      Sign Up for an Account
                    </h1>
                    <div
                      style={{
                        color: "#6c757d",
                        fontWeight: 500,
                        fontSize: "16px",
                      }}
                    >
                      Create a new account
                    </div>
                  </div>

                  <Form.Item
                    name="name"
                    rules={[
                      {
                        required: true,
                        message: "Please input your name!",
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
                      placeholder="Name"
                    />
                  </Form.Item>
                  <Form.Item
                    name="email"
                    rules={[
                      {
                        type: "email",
                        message: "The input is not valid E-mail!",
                      },
                      {
                        required: true,
                        message: "Please input your E-mail!",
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
                      placeholder="Email"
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

                  <Form.Item
                    name="confirm_password"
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
                            new Error("The two passwords do not match!")
                          );
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      style={{
                        borderRadius: 10,
                        fontSize: "14px",
                        height: "60px",
                      }}
                      size="large"
                      placeholder="Confirm Password"
                    />
                  </Form.Item>

                  <Form.Item>
                    <Button
                      style={{
                        marginTop: "10px",
                        backgroundColor: secondaryColor,
                        color: "#FFF",
                        border: "none",
                        height: "50px",
                      }}
                      loading={submitLoading}
                      size="large"
                      htmlType="submit"
                      block
                    >
                      Register
                    </Button>
                  </Form.Item>
                </div>
                <Flex
                  justify="center"
                  style={{ paddingTop: "8px", marginTop: "16px" }}
                >
                  <Flex style={{ margin: "0" }}>
                    <span
                      style={{
                        color: "#6c757d",
                        fontWeight: "500",
                        fontSize: "16px",
                        marginRight: "4px",
                      }}
                    >
                      Already a Member?
                    </span>
                    <Link
                      to="/sign-in"
                      style={{
                        color: "#212529",
                        fontWeight: "500",
                        fontSize: "16px",
                      }}
                    >
                      Sign In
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
