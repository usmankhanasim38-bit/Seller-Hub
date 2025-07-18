import React, { Suspense } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import LogoAnimation from "../components/logo-animation";
import Page from "../modules/page";

import { setData, setSessionData } from "../redux/actions";

import ProtectedRoute from "./ProtectedRoute";
import { Admins } from "./admin";
import { Auth } from "./auth";
import { Users } from "./user";
import { Spin } from "antd";
import { DefaultAdminPage, DefaultUserPage } from "../config";
import SignIn from "../modules/auth/sign-in";
import ZidRedirect from "../modules/auth/zid-redirect";

export default function Routers({ loading }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.data);
  const session = useSelector((state) => state.session.data);
  const loginType = user?.loginType;

  const pages = {
    admin: Admins,
    user: Users,
  };

  const router = createBrowserRouter([
    // Special routes that should be handled before authentication checks
    {
      path: "salla-webhook",
      element: <SignIn />,
    },
    {
      path: "zid-webhook",
      element: <SignIn />,
    },
    {
      path: "redirect-zid",
      element: <ZidRedirect />,
    },
    // Root redirect
    {
      path: "/",
      element: (
        <Navigate to={loginType == 1 ? DefaultAdminPage : DefaultUserPage} />
      ),
    },
    // Auth routes
    ...Auth,
    // Protected routes for authenticated users
    ...(loginType
      ? [
          {
            path: "/",
            element: (
              <Page
                user={user}
                setData={(e) => dispatch(setData(e))}
                setSessionData={(e) => dispatch(setSessionData(e))}
                session={session}
              />
            ),
            children: (pages[loginType] || []).map((d, i) => ({
              path: d.path,
              element: (
                <ProtectedRoute
                  user={user}
                  setData={(e) => dispatch(setData(e))}
                  setSessionData={(e) => dispatch(setSessionData(e))}
                  session={session}
                  element={d.element}
                />
              ),
            })),
          },
          {
            path: "*",
            element: <Navigate to="/" />,
          },
        ]
      : []),
    // Catch-all for unauthenticated users
    {
      path: "*",
      element: <Navigate to="/sign-in" />,
    },
  ]);

  if (loading) {
    return <Spin />;
  }

  return (
    <>
      <RouterProvider router={router} />
    </>
  );
}
