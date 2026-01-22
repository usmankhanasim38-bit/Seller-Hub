import { Input, message, Select, Tag } from "antd";
import React, { useEffect, useState } from "react";
import Table2 from "../../../components/tables/table2";
import { Wrapper } from "./style";
import { BorderFilter, ConvertParams, PaginationConfig } from "../../../config";
import { MakeApiCall } from "../../../apis";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

export default function SchedulerSetting({ userData }) {
  const { t } = useTranslation();
  const [totalPage, setTotalPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [tableData, setTableData] = useState([]);
  const [tableLoading, setTableLoading] = useState(true);
  const [sortFilters, setSortFilters] = useState("");
  const [reportNameList, setReportNameList] = useState([]);
  const [reportNameLoading, setReportNameLoading] = useState(true);
  const [filters, setFilters] = useState({
    event_name: null,
    user_id: null,
  });
  const [userList, setUserList] = useState([]);
  const [userLoading, setUserLoading] = useState(true);

  const columns = [
    {
      title: t('schedulerSetting.reportName', 'Report Name'),
      dataIndex: "event_label",
      key: "event_label",
      render: (e) => {
        return <b>{e}</b>;
      },
    },
    {
      title: t('schedulerSetting.reportType', 'Report Type'),
      dataIndex: "event_process_type",
      key: "event_process_type",
      render: (e) => {
        return (
          <Tag color="blue" bordered={false}>
            {e}
          </Tag>
        );
      },
    },
    {
      title: t('schedulerSetting.lastSynced', 'Last Synced'),
      dataIndex: "updated_at",
      key: "updated_at",
      render: (e) => {
        return (
          <div>{dayjs(new Date(e * 1000)).format("MMM DD, YYYY hh:mm A")}</div>
        );
      },
    },
    {
      title: t('schedulerSetting.dailyFrequency', 'Daily Frequency'),
      dataIndex: "daily_frequency",
      key: "daily_frequency",
      render: (e) => {
        return (
          <Input
            prefix={
              <Select
                variant="filled"
                defaultValue={t('schedulerSetting.daily', 'Daily')}
                onClick={(e) => {
                  e.stopPropagation();
                }}
                options={[
                  { label: t('schedulerSetting.daily', 'Daily'), value: 'Daily' },
                  { label: t('schedulerSetting.weekly', 'Weekly'), value: 'Weekly' },
                  { label: t('schedulerSetting.monthly', 'Monthly'), value: 'Monthly' },
                ]}
                className="w-100px me-3"
              />
            }
            className="w-175px"
            defaultValue={e}
          />
        );
      },
    },
    {
      title: t('schedulerSetting.previousDays', 'Previous Days'),
      dataIndex: "previous_days",
      key: "previous_days",
      align: "center",
    },
  ];

  const getAdminSchedulerList = async (data) => {
    setTableLoading(true);
    const { user_id, ...rest } = data;
    const response = await MakeApiCall(
      `get-user-scheduler/${user_id}${ConvertParams(rest)}`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status) {
      setTotalPage(response?.data?.pagination?.totalCount || 0);
      setTableData(response?.data?.records || []);
      setTableLoading(false);
    } else {
      message.warning(response?.message);
      setTableLoading(false);
      setTableData([]);
    }
  };

  const getReportNameList = async () => {
    setReportNameLoading(true);
    const response = await MakeApiCall(
      `list-all-reports`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status) {
      console.log(response?.data, "response?.data");
      setReportNameList(response?.data?.records || []);
      setReportNameLoading(false);
    } else {
      message.warning(response?.message);
      setReportNameLoading(false);
      setReportNameList([]);
    }
  };

  const getUserList = async () => {
    setUserLoading(true);
    const response = await MakeApiCall(
      `get-users`,
      "get",
      null,
      true,
      {},
      userData?.token
    );

    if (response?.status) {
      setUserList(
        response?.data?.records?.map((d) => ({
          label: d?.name,
          value: d?.id,
        })) || []
      );
      if (response?.data?.records?.length > 0) {
        setTableLoading(true);
        setTableData([]);
        const id = response?.data?.records?.[0]?.id;
        getAdminSchedulerList({
          page: page,
          sort: sortFilters,
          "page-size": pageSize,
          ...filters,
          user_id: id,
        });
        setFilters({
          ...filters,
          user_id: id,
        });
      }
      setUserLoading(false);
    } else {
      message.warning(response?.message);
      setUserLoading(false);
      setUserList([]);
    }
  };

  useEffect(() => {
    getReportNameList();
    setReportNameList([]);
    setReportNameLoading(true);

    setUserLoading(true);
    setUserList([]);
    getUserList();
    return () => {};
  }, []);
  return (
    <Wrapper>
      <div className="card pulse mb-3" style={{ border: BorderFilter }}>
        <div className="card-header d-flex justify-content-between align-items-center">
          <div className="card-title d-flex">
            <Select
              placeholder={t('schedulerSetting.reportName', 'Report Name')}
              className="me-3"
              loading={reportNameLoading}
              options={reportNameList?.map((d) => ({ label: d, value: d }))}
              style={{ width: "250px" }}
              onChange={(e) => {
                const obj = {
                  ...filters,
                  event_name: e,
                };
                setTableLoading(true);
                setTableData([]);
                getAdminSchedulerList({
                  page: page,
                  sort: sortFilters,
                  "page-size": pageSize,
                  ...obj,
                });
                setFilters(obj);
              }}
              value={filters?.event_name}
            />
          </div>
          <div className="card-toolbar">
            <Select
              options={userList}
              loading={userLoading}
              onChange={(e) => {
                const obj = {
                  ...filters,
                  user_id: e,
                };
                setTableLoading(true);
                setTableData([]);
                getAdminSchedulerList({
                  page: page,
                  sort: sortFilters,
                  "page-size": pageSize,
                  ...obj,
                });
                setFilters(obj);
              }}
              value={filters?.user_id}
              placeholder={t('schedulerSetting.selectSellers', 'Select Sellers')}
              className="w-200px"
            />
          </div>
        </div>
      </div>
      <div className="card pulse">
        <div style={{ padding: "0px 15px", marginTop: "10px" }}>
          <Table2
            setSortFilters={setSortFilters}
            sortFilters={sortFilters}
            dataSource={tableData}
            loading={tableLoading}
            columns={columns}
            rowClassName={
              (record, index) =>
                index % 2 === 0 ? "table-row-light" : "table-row-dark" // Alternating row colors
            }
            scroll={{ x: "max-content" }}
            onSortChange={(sort, currentPage, pageSize) => {
              setPageSize(pageSize);
              setPage(currentPage);
              getAdminSchedulerList({
                page: currentPage,
                "page-size": pageSize,
                sort,
                ...filters,
              });
            }}
            pagination={PaginationConfig({
              pageSize,
              page,
              totalPage,
            })}
          />
        </div>
      </div>
    </Wrapper>
  );
}
