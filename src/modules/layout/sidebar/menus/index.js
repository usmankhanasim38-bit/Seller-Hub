import { Icon } from "@iconify/react/dist/iconify.js";
import { Link } from "react-router-dom";
import { AdminMenus } from "./admin";
import { UserMenus } from "./user";

const colors = [
  "#3a6dfb",
  "#f08e8f",
  "#00c2f2",
  "#ffa701",
  "#39ca0c",
  "#a3a3a3",
];

export const FindMenus = (type) => {
  return {
    admin: AdminMenus,
    user: UserMenus,
  }?.[type]?.map((d, i) => {
    const lightColor = "#e4e4e4" || colors?.[i];
    if (d?.children) {
      return {
        ...d,
        icon: (
          <div className="p-3 ">
            <Icon icon={d.icon} width={24} color={"#000"} />
          </div>
        ),

        label: typeof d.label === 'function' ? d.label() : d.label,
        children: d?.children?.map((d) => {
          return {
            ...d,
            icon: <></>,
            label: <Link to={d.key}>{typeof d.label === 'function' ? d.label() : d.label}</Link>,
          };
        }),
      };
    }
    return {
      ...d,
      icon: (
        <div className="p-3 ">
          <Icon icon={d.icon} width={24} color={"#000"} />
        </div>
      ),
      label: <Link to={d.key}>{typeof d.label === 'function' ? d.label() : d.label}</Link>,
    };
  });
};
