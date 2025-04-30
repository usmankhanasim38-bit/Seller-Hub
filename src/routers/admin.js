import { lazy } from "react";

const DataScheduler = lazy(() => import("../modules/admin/data-scheduler"));
const UserList = lazy(() => import("../modules/admin/user-list"));

export const Admins = [
  {
    path: "manage-user",
    element: <UserList />,
  },
  {
    path: "data-scheduler",
    element: <DataScheduler />,
  },
];
