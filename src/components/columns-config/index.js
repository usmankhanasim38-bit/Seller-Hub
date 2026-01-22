import { Button, Checkbox, Dropdown, Menu } from "antd";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

export default function ConfigColumns({ columns, onUpdate }) {
  const { t } = useTranslation();
  const [visibleColumns, setVisibleColumns] = useState(
    columns.map((col) => col.title)
  );

  const columnMenu = (
    <Menu>
      <Menu.Item key="columns">
        <Checkbox.Group
          value={visibleColumns}
          className="d-grid"
          onChange={(checkedValues) => {
            setVisibleColumns(checkedValues);
          }}
        >
          {columns.map((col) => (
            <Checkbox value={col?.title} key={col.title}>
              {col.title}
            </Checkbox>
          ))}
        </Checkbox.Group>
        <Button
          className="mt-2 d-flex justify-content-end"
          size="small"
          style={{ borderRadius: "8px" }}
          type="primary"
          onClick={() => {
            console.log(visibleColumns, columns, "selected");
          }}
        >
          {t('columnsConfig.save', 'Save')}
        </Button>
      </Menu.Item>
    </Menu>
  );
  return (
    <Dropdown open overlay={columnMenu} trigger={["click"]}>
      <Button>{t('columnsConfig.toggleColumns', 'Toggle Columns')}</Button>
    </Dropdown>
  );
}
