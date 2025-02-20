import DataScheduler from "../modules/admin/data-scheduler";
import UserList from "../modules/admin/user-list";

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
