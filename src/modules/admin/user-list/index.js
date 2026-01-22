import { Icon } from "@iconify/react/dist/iconify.js";
import { Button, Input, message, Popconfirm, Badge, Avatar } from "antd";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { MakeApiCall } from "../../../apis";
import { AddBTN } from "../../../components/button";
import Table2 from "../../../components/tables/table2";
import {
  DefaultAdminPage,
  DefaultUserPage,
  ORIGIN,
  PaginationConfig,
  primaryColor,
  Types,
} from "../../../config";
import { fakeImage } from "../../../config/fakeData";
import UserModal from "./user-config";

const findRoutes = {
  admin: DefaultAdminPage,
  user: DefaultUserPage,
};

const { Search } = Input;

export default function UserList(props) {
  const { setData, userData } = props;
  const { t } = useTranslation();
  const language = useSelector((state) => state.language);

  const navigate = useNavigate();

  const [totalPage, setTotalPage] = useState(0);
  const [perPage, setPerPage] = useState(20);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [list, setList] = useState([]);
  const [fileList, setFileList] = useState([]);

  const [visible, setVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const getUserList = async (data) => {
    setLoading(true);
    const response = await MakeApiCall(
      `user?page=${data?.page || page || 1}&pageSize=${
        data?.perPage || perPage
      }`,
      "get",
      null,
      true,
      {},
      userData?.token
    );
    // const response_ = {
    //   code: 200,
    //   status: true,
    //   message: "Data Found.",
    //   data: {
    //     records: [
    //       {
    //         id: 11,
    //         rds_credential_id: null,
    //         server_credential_id: null,
    //         name: "Dev",
    //         seller_name: "Dev",
    //         user_type: 2,
    //         email: "dev@gmail.com",
    //         photo: null,
    //         db_name: "ee_db_heyfum6ukb_dev",
    //         contact_no: null,
    //         status: 1,
    //         pending_reports: 0,
    //         user_status: 0,
    //         created_at: 1728452326,
    //         updated_at: 1728452394,
    //         deleted_at: null,
    //         deleted_by: null,
    //       },
    //       {
    //         id: 8,
    //         rds_credential_id: null,
    //         server_credential_id: null,
    //         name: "Jenish.D",
    //         seller_name: "Jenish",
    //         user_type: 2,
    //         email: "cord4.jenish@gmail.com",
    //         photo: null,
    //         db_name: "cheddy_analytics_db_fxqd6i1d5w_jenish",
    //         contact_no: null,
    //         status: 1,
    //         pending_reports: 0,
    //         user_status: 0,
    //         created_at: 1727864830,
    //         updated_at: 1728383308,
    //         deleted_at: null,
    //         deleted_by: null,
    //       },
    //       {
    //         id: 2,
    //         rds_credential_id: null,
    //         server_credential_id: null,
    //         name: "john User",
    //         seller_name: "john User",
    //         user_type: 2,
    //         email: "johnuser@gmail.com",
    //         photo: null,
    //         db_name: "john_db_tq2kpibvua_john_user",
    //         contact_no: null,
    //         status: 1,
    //         pending_reports: 1,
    //         user_status: 0,
    //         created_at: 1724760496,
    //         updated_at: 1729818004,
    //         deleted_at: null,
    //         deleted_by: null,
    //       },
    //     ],
    //     pagination: {
    //       totalCount: 3,
    //       page: 1,
    //       page_size: 10,
    //       page_count: 1,
    //     },
    //   },
    //   error: [],
    // };
    if (response?.status) {
      console.log('API Response:', response?.data);
      console.log('Records count:', response?.data?.records?.length);
      console.log('Pagination:', response?.data?.pagination);
      setTotalPage(response?.data?.pagination?.total || 0);
      setList(response?.data?.records || []);
      setLoading(false);
    } else {
      message.warning(response?.message);
      setLoading(false);
      setList([]);
    }
  };

  const DeleteUser = async (id) => {
    message.destroy();
    message.loading(t('messages.deletingUser', 'Deleting User...'), 0);
    const response = await MakeApiCall(
      `user/${id}`,
      "delete",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status) {
      setLoading(true);
      getUserList();
      message.destroy();
      message.success(response?.message);
    } else {
      message.destroy();
      message.warning(response?.message);
    }
  };

  useEffect(() => {
    getUserList({
      page: page,
      perPage: perPage,
    });

    return () => {};
  }, []);

  const SwitchAccount = async (id) => {
    const response = await MakeApiCall(
      `user/switch-user/${id}`,
      "get",
      {
        // id: id,
      },
      true,
      {},
      userData?.token
    );
    // const response_ = {
    //   code: 200,
    //   status: true,
    //   message: "Data Found.",
    //   data: {
    //     auth_token_data: {
    //       access_token:
    //         "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiIiLCJhdWQiOiIiLCJqdGkiOiIiLCJpYXQiOjE3Mjk4MzE4MTYuODI4NTE2LCJleHAiOjE3Mjk4MzU3MTYuODI4NTE2LCJ1aWQiOjJ9.3JbmOuHaWe7_UOT3-ih80OMQcy6J3ZGxVGeGTUcO0NI",
    //       expire_in: 1729835716,
    //     },
    //     user_data: {
    //       id: 2,
    //       rds_credential_id: null,
    //       server_credential_id: null,
    //       parent: 0,
    //       name: "John User",
    //       first_name: null,
    //       last_name: null,
    //       seller_name: "John User",
    //       seller_id: null,
    //       user_type: 2,
    //       email: "Johnuser@gmail.com",
    //       photo: null,
    //       db_name: "John_db_tq2kpibvua_John_user",
    //       contact_no: null,
    //       address: null,
    //       city: null,
    //       country: null,
    //       postal_code: null,
    //       company_registration_number: null,
    //       company_name: null,
    //       invoice_number: null,
    //       status: 1,
    //       pending_reports: 1,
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
    //       created_at: 1724760496,
    //       updated_at: 1729818004,
    //       deleted_at: null,
    //       deleted_by: null,
    //       is_user_credential: 1,
    //     },
    //   },
    //   error: [],
    // };
    if (response?.status === true) {
      console.log(response, "response");
      const type = Types?.[response?.data?.user_data?.user_type];
      const obj = {
        admin: userData,
        user: response?.data,
        loginType: type,
        token: response?.data?.auth_token,
        // marketplace_id: "ATVPDKIKX0DER",
        seller_type: "seller",
      };

      setData(obj);
      navigate(findRoutes?.[type]);
    } else {
      message.warning(response?.message);
    }
  };

  const handleCancel = () => {
    setVisible(false);
    setEditingUser(null);
    setFileList([]);
  };

  const CreateUser = async (data) => {
    message.destroy();
    message.loading(t('messages.creatingUser', 'Creating User...'), 0);

    const formData = new FormData();
    formData.append("first_name", data.first_name);
    formData.append("last_name", data.last_name);
    formData.append("email", data.email);
    formData.append("contact_no", data.contact_no);
    formData.append("password", data.password);

    // Check if fileList is not empty
    if (fileList.length > 0) {
      const file = fileList[0];
      if (file.originFileObj) {
        formData.append("photo", file.originFileObj);
      }
    } else {
      // formData.append("photo", null);
    }

    console.log(data, "data");

    const response = await MakeApiCall(
      `user`,
      "post",
      formData,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      handleCancel();
      setLoading(true);
      getUserList();
      message.destroy();
      message.success(response?.message || t('messages.successfullyCreated', 'Successfully created'));
    } else {
      message.destroy();
      message.warning(response?.message || t('messages.failedToCreate', 'Failed to create'));
    }
  };

  const UpdateUser = async (data) => {
    if (!editingUser?.id) return;
    message.destroy();
    message.loading(t('messages.updatingUser', 'Updating User...'), 0);

    const formData = new FormData();
    formData.append("first_name", data.first_name);
    formData.append("last_name", data.last_name);
    formData.append("email", data.email);
    formData.append("contact_no", data.contact_no);

    console.log(fileList[0]?.originFileObj, data, "fileList");

    // Check if fileList is not empty
    if (fileList.length > 0) {
      const file = fileList[0];
      if (file.originFileObj) {
        formData.append("photo", file.originFileObj);
      }
    } else {
      // formData.append("photo", null);
    }

    const response = await MakeApiCall(
      `user/${editingUser?.id}`,
      "post",
      formData,
      true,
      {},
      userData?.token
    );

    if (response?.status === true) {
      handleCancel();
      setLoading(true);
      getUserList();
      message.destroy();
      message.success(response?.message || t('messages.successfullyUpdated', 'Successfully updated'));
    } else {
      message.destroy();
      message.warning(response?.message || t('messages.failedToUpdate', 'Failed to update'));
    }
  };

  const handleSubmit = (values) => {
    console.log(values, "values");
    if (editingUser) {
      console.log("Updated values:", values, editingUser);
      // Handle update logic here
      UpdateUser(values);
    } else {
      CreateUser(values);
      console.log("Submitted values:", values);
      // Handle create logic here
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    console.log(user, "user");
    setVisible(true);
  };

  // Columns configuration
  const columns = [
    {
      title: "#",
      key: "index",
      render: (text, record, index) => index + 1,
    },
    {
      title: t('userList.userDetails', 'User Details'),
      dataIndex: "photo",
      key: "photo",
      sorter: (a, b) => a.name.localeCompare(b.name),
      render: (pic, record) => (
        <>
          <div className="d-flex align-items-center">
            <Avatar
              size={50}
              src={pic ? ORIGIN + pic : undefined}
              style={{ marginInlineEnd: 12 }}
            >
              {record.name ? record.name.charAt(0).toUpperCase() : 'U'}
            </Avatar>
            <div className="d-flex flex-column">
              <a
                href=""
                className="text-dark mb-1 fw-bolder"
                style={{ fontSize: "13px" }}
              >
                {record.name}
              </a>
              <span>{record.email}</span>
            </div>
          </div>
        </>
      ),
    },

    {
      title: t('userList.mobile', 'Mobile'),
      dataIndex: "mobile",
      key: "mobile",
      // sorter: (a, b) => a.mobile.localeCompare(b.mobile),
      render: (e) => {
        return <>{e || "-"}</>;
      },
    },
    {
      title: t('userList.pendingLogs', 'Pending Logs'),
      dataIndex: "pending_reports",
      key: "pending_reports",
      sorter: (a, b) => a.pending_reports - b.pending_reports,
      render: (e) => {
        return <>{e || "-"}</>;
      },
    },
    {
      title: t('userList.switchUser', 'Switch User'),
      key: "switchUser",
      align: "center",

      render: (_, row) => (
        <div className="text-center d-flex justify-content-center">
          <Link
            onClick={() => SwitchAccount(row?.id)}
            style={{
              display: "flex",
              alignItems: "center",
              fontWeight: "bold",
            }}
            to
          >
            <Icon
              icon="akar-icons:link-chain"
              className="me-2"
              width={22}
            ></Icon>
            {t('userList.switchAccount', 'Switch Account')}
          </Link>
        </div>
      ),
    },
    {
      title: t('userList.status', 'Status'),
      dataIndex: "status",
      key: "status",
      render: (e) => {
        return (
          <>
            {e === "1" ? <Badge status="error" /> : <Badge status="success" />}
          </>
        );
      },
    },
    {
      title: t('userList.createdAt', 'Created At'),
      dataIndex: "created_at",
      key: "created_at",
      render: (timestamp) => {
        const date = new Date(timestamp * 1000); // Multiply by 1000 to convert seconds to milliseconds
        return date.toLocaleString(); // Returns date in a readable format
      },
    },
    {
      title: t('userList.action', 'Action'),
      key: "action",
      align: "center",
      render: (_, row) => (
        <div>
          <Button
            onClick={() => {
              handleEdit(row);
            }}
            className="btn btn-icon shadow-sm bg-white me-2"
            type="link"
          >
            <Icon icon="solar:pen-broken" width={22} />
          </Button>
          <Popconfirm
            placement={language.direction === 'rtl' ? 'rightTop' : 'leftTop'}
            title={t('confirmDelete', 'Are you sure you want to delete?')}
            okText={t('yes', 'Yes')}
            cancelText={t('no', 'No')}
            onConfirm={() => {
              DeleteUser(row?.id);
            }}
          >
            <Button type="link" className="btn btn-icon bg-light">
              <Icon
                icon="solar:trash-bin-2-broken"
                style={{ color: "#ff5454" }}
                width={22}
              />
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div className="card  pulse">
      <div className="card-header">
        <div className="card-title">{t('userList.title', 'User Lists')}</div>
        <div className="card-toolbar">
          <Search
            placeholder={t('userList.searchPlaceholder', 'Enter search term')}
            allowClear
            size="large"
            // onSearch={onSearch}
            style={{ width: 300, marginInline: 12 }}
          />
          <Button
            color="default"
            size="large"
            className="me-3 px-5"
            variant="solid"
            onClick={() => setVisible(true)}
          >
            {t('userList.addUser', 'Add User')}
          </Button>
          {/* <AddBTN onClick={() => setVisible(true)} type="primary">
            + Add User
          </AddBTN> */}
        </div>
      </div>
      <div className="card-body pt-2">
        <Table2
          scroll={{ x: "max-content" }}
          columns={columns}
          loading={loading}
          dataSource={list}
          pagination={PaginationConfig({
            perPage,
            page,
            totalPage,
            onChange: (e, f) => {
              setPerPage(f);
              setPage(e);
              getUserList({
                page: e,
                perPage: f,
              });
            },
          })}
        />
      </div>
      <UserModal
        visible={visible}
        onCancel={handleCancel}
        onSubmit={handleSubmit}
        data={editingUser}
        fileList={fileList}
        setFileList={setFileList}
      />
    </div>
  );
}
