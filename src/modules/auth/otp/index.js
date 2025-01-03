import { Button, Form, Input, message, Flex } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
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
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleLogin = (data) => {

    const enteredOtp = otp.join(""); // Combine the OTP array into a string
    if (enteredOtp === correctOTP) {
      message.success("OTP verified successfully!");
    } else {
        message.success("OTP verified successfully!");
    }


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
          user_type: 2,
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

  const handleSubmit = () => {
   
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
            className="d-flex justify-content-between flex-column-fluid flex-column w-100 mw-450px box-l p-15 pt-10 rounded-4 mx-auto sign-in "
            style={{}}
          >
            {/*begin::Body*/}
            <div className="py-10 pb-10 pt-0 w-100" style={{paddingTop:'0px !important'}}>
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
                      OTP Verification
                    </h1>
                    {/*end::Title*/}
                    {/*begin::Text*/}
                    <div
                      className="text-gray-500 fw-semibold fs-6 head-subtitle"
                      data-kt-translate="general-desc"
                    >
                      A OTP Password has been sent to <b>pd@gmail.com</b>
                    </div>
                    {/*end::Link*/}
                  </div>
                  {/*begin::Heading*/}
                  {/*begin::Input group=*/}
         
                  <Form.Item label="" required>
                    <div style={{ display: "flex", gap: "25px" }}>
                        {otp.map((digit, index) => (
                        <Input
                        className="h-50px text-center"
                            key={index}
                            id={`otp-${index}`}
                            value={digit}
                            maxLength={1}
                            onChange={(e) => handleChange(e.target.value, index)}
                            onKeyDown={(e) => handleKeyDown(e, index)}
                            style={{ fontSize:'16px' }}
                        />
                        ))}
                    </div>
                    </Form.Item>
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
                        Verify OTP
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
              <Flex justify="center" className="m-0 w-100">
       
                  <Link to='/sign-in' className="link-dark fw-bold fs-5 head-subtitle" >
                    Resend OTP?
                  </Link>
                </Flex>
              <Flex justify="center" className=" pt-2 mt-5">
              
                <Flex className="m-0 w100">
                  <span
                    className="text-gray-500 fw-bold fs-5 me-2 head-subtitle"
                    data-kt-translate="sign-in-head-desc"
                  >
                    Back to sign in?
                  </span>
                  <Link to='/sign-in' className="link-dark fw-bold fs-5 head-subtitle" >
                    Sign In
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
