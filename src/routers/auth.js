import ForgotPassword from "../modules/auth/forgot-password";
import OTP from "../modules/auth/otp";
import SignIn from "../modules/auth/sign-in";
import SignUp from "../modules/auth/sign-up";

export const Auth = [
  {
    path: "/sign-in",
    element: <SignIn />,
  },
  {
    path: "/sign-up",
    element: <SignUp />,
  },
  {
    path: "/otp",
    element: <OTP />,
  },
  {
    path: "/seller-reset-password",
    element: <ForgotPassword />,
  },
];
