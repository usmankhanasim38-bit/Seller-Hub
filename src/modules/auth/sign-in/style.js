import styled from "styled-components";
import { thirdColor, primaryColor, secondaryColor } from "../../../config";

export const Wrapper = styled.div`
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
        ${thirdColor} 26%,
        ${thirdColor} 72%,
        transparent 72%,
        transparent 82%,
        ${primaryColor} 82%,
        ${primaryColor} 100%
      ),
      linear-gradient(
        45deg,
        transparent 0%,
        transparent 4%,
        ${primaryColor} 4%,
        ${primaryColor} 22%,
        ${secondaryColor} 22%,
        ${secondaryColor} 60%,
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
  .h-100 {
    height: 100%;
  }
  .sign-in {
    max-height: 580px !important;
  }
  .box-l {
    background-color: #ddd;
    position: relative;
    border: 2px solid transparent;
    /* background: linear-gradient(71deg, #ededed, #ededed, #ededed); */
    background: #fff;
    background-clip: padding-box;
    border-radius: 20px !important;
    padding: 40px;
  }
  .box-l::before {
    content: "";
    background: #fff;
    /* background: linear-gradient(71deg, #f5f5f5, #f3f3f3, #f5f5f5); */
    position: absolute;
    content: "";
    z-index: -1;
    border-radius: 20px;
    box-shadow: 0 0 75px #dddddddb;
  }
  .mw-450px {
    max-width: 450px !important;
  }
  .text-center {
    text-align: center;
  }
  .head-title {
    font-weight: bold;
  }
  .head-subtitle {
    font-size: 14px;
    color: #656565;
    font-weight: 500;
    font-family: Inter;
  }
  .h-60px {
    height: 60px !important;
  }
  .h-50px {
    height: 50px !important;
  }
  @media (max-width: 767px) and (min-width: 300px) {
    .sidebox-img {
      display: none !important;
    }
    .main-box {
      width: 100% !important;
      padding: 0.5rem !important;
    }
    .sign-in {
      padding: 2rem !important;
    }
    .head-title {
      font-size: 19px;
    }
    .head-subtitle {
      font-size: 12px;
    }
  }
  @media (max-width: 1099px) and (min-width: 768px) {
    .sidebox-img {
      display: none !important;
    }
    .main-box {
      width: 100% !important;
      padding: 0.5rem !important;
    }
  }
  @media (max-width: 1400px) and (min-width: 1100px) {
    .sidebox-img {
      background-size: cover !important;
      background-position: center !important;
    }
  }
  .ant-input-outlined:focus-within {
    box-shadow: none;
  }
  .ant-input::placeholder {
    color: #b1b1b1;
  }

  .form-section {
    display: flex;
    flex-direction: column;
    flex: 0 0 50%;
    align-items: center;
    padding: 10px;
    margin: auto;

    @media (max-width: 768px) {
      flex: 0 0 100%;
      width: 100%;
    }
  }

  .bg-section {
    flex: 0 0 50%;
    background-image: url(../../assets/bew-bg.png);
    background-size: contain;
    background-repeat: no-repeat;
    background-position: right;

    @media (max-width: 768px) {
      display: none;
    }
  }
`;
