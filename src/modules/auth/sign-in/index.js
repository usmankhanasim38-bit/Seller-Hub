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
      token: data?.data?.auth_token_data?.access_token,
    };
    // dispatch(setData(obj));
    navigate('/otp');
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

  return (
    <Wrapper>
      <div
        className="d-flex flex-row flex-lg-row flex-column-fluid  h-100"
        style={{ backgroundColor: "#ededed" }}
      >
        {/*begin::Logo*/}
        {/* <a href="index.html" class="d-block d-lg-none mx-auto py-20 bdr">
					<img alt="Logo" src="assets/media/logo.png" class="theme-light-show h-25px" />
					<img alt="Logo" src="assets/media/logos/default-dark.svg" class="theme-dark-show h-25px" />
				</a> */}
        {/*end::Logo*/}
        {/*begin::Aside*/}
        <div
          className="d-flex flex-column flex-column-fluid flex-center w-lg-60 p-10  my-auto  main-box"
          style={{ width: "50%" }}
        >
          {/*begin::Wrapper*/}
          <div
            className="d-flex justify-content-between flex-column-fluid flex-column w-100 mw-450px box-l p-15 pt-13 rounded-4 mx-auto sign-in "
            style={{}}
          >
            {/*begin::Body*/}
            <div className="py-10 pb-0 pt-0 w-100" style={{paddingTop:'0px !important'}}>
            <div className=" text-center">
              <img
                alt="Logo"
                src="../../assets/logo-icon.png"
                className="theme-light-show w-50px"
                style={{width:'100px',}}
              />
            </div>
              {/*begin::Form*/}
              {/* <form className="form w-100" noValidate="novalidate" id="kt_sign_in_form" data-kt-redirect-url="index.html" action="#"> */}
              {/*begin::Body*/}
              <Form
                name="signin"
                style={{ marginTop: "20px" }}
                initialValues={{ remember: true }}
                onFinish={onFinish}
                className="form w-100"
              >
                <div className="card-body">
                  {/*begin::Heading*/}
                  <div className="text-center mb-7">
                    {/*begin::Title*/}
                    <h1
                      className="head-title text-gray-900 mb-3 fs-2x"
                      data-kt-translate="sign-in-title"
                    >
                      Sign In to your account
                    </h1>
                    {/*end::Title*/}
                    {/*begin::Text*/}
                    <div
                      className="text-gray-500 fw-semibold fs-6 head-subtitle"
                      data-kt-translate="general-desc"
                    >
                      Enter your credentials to view all insights
                    </div>
                    {/*end::Link*/}
                  </div>
                  {/*begin::Heading*/}
                  {/*begin::Input group=*/}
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
                      }}
                      size="large"
                      // variant="filled"
                      className="h-60px"
                      placeholder="Email / Phone number"
                    />
                  </Form.Item>
                  {/*end::Input group=*/}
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
                      }}
                      className="h-60px"
                      size="large"
                      // variant="filled"
                      placeholder="Password"
                    />
                  </Form.Item>
                  {/*end::Input group=*/}
                  {/*begin::Wrapper*/}
                  <div className="d-flex flex-stack flex-wrap gap-3 fs-base fw-semibold mb-0">
                    <div />
                    {/*begin::Link*/}
                    <Link className="link-dark head-subtitle">Forgot Password?</Link>
                    {/*end::Link*/}
                  </div>
                  {/*end::Wrapper*/}
                  {/*begin::Actions*/}
                  <div className>
                    {/*begin::Submit*/}
                    <Form.Item>
                      <Button
                        style={{
                          marginTop: "10px",
                          background: secondaryColor,
                          color: "#FFF",
                          fontSize:'15px',
                          border: "none",
                        }}
                        className="h-50px"
                        loading={submitLoading}
                        size="large"
                        htmlType="submit"
                        block
                      >
                        Sign In
                      </Button>
                    </Form.Item>
                    {/*end::Submit*/}
                  </div>
                  {/*end::Actions*/}
                </div>
                {/*begin::Body*/}
              </Form>
              {/*end::Form*/}
              {/*begin::Header*/}
              <Flex justify="center" className=" pt-2 mt-5">
                <Flex className="m-0">
                  <span
                    className="text-gray-500 fw-bold fs-5 me-2 head-subtitle"
                    data-kt-translate="sign-in-head-desc"
                  >
                    Not a Member yet?
                  </span>
                  <Link to='/sign-up' className="link-dark fw-bold fs-5 head-subtitle" >
                    Sign Up
                  </Link>
                </Flex>
              </Flex>
              {/*end::Header*/}
            </div>
            {/*end::Body*/}
          </div>
          {/*end::Wrapper*/}
        </div>
        {/*end::Aside*/}
        {/*begin::Body*/}
        <div
          className="flex-lg-row-fluid bgi-size-cover bgi-position-y-center bgi-position-x-end bgi-no-repeat sidebox-img"
          style={{
            backgroundImage: "url(../../assets/bew-bg.png)",
            width: "50%",
            backgroundSize: "contain",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "right",
          }}
        />
        {/*begin::Body*/}
      </div>

     
    </Wrapper>
  );
}
