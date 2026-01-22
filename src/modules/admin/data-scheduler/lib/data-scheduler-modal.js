import React, { useEffect, useState } from "react";
import {
  Button,
  Form,
  Modal,
  Checkbox,
  Select,
  TimePicker,
  Row,
  Col,
} from "antd";
import { PlusOutlined, MinusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

const { Option } = Select;

const EventModal = ({
  visible,
  onCancel,
  onSubmit,
  users,
  selectedRowKeys,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setLoading(false);
      form.resetFields();
      form.setFieldsValue({
        is_all_user: false,
        user_ids: [],
        daily_frequency_slots: [{ time: null }], // Default time picker
      });
    }
  }, [visible, form]);

  const handleAllUsersChange = (e) => {
    form.setFieldsValue({ user_ids: e.target.checked ? users : [] });
  };

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        const formattedData = {
          is_all_user: values.is_all_user ? 1 : 0,
          user_ids: values.is_all_user ? [] : values.user_ids,
          admin_scheduler_ids: selectedRowKeys,
          daily_frequency_slots: values.daily_frequency_slots
            .map((slot) =>
              slot.time ? dayjs(slot.time).format("HH:mm") : null
            )
            .filter(Boolean),
        };
        setLoading(true);
        onSubmit(formattedData);
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  return (
    <Modal
      visible={visible}
      title={t('schedulerModal.title', 'Scheduler Settings')}
      onCancel={onCancel}
      footer={[
        <Button key="back" onClick={onCancel}>
          {t('buttons.cancel', 'Cancel')}
        </Button>,
        <Button
          key="submit"
          type="primary"
          onClick={handleOk}
          loading={loading}
          style={{ marginInlineStart: 8 }}
        >
          {t('buttons.submit', 'Submit')}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="eventForm">
        <Row gutter={16} align="middle">
          <Col span={8}>
            <Form.Item
              name="is_all_user"
              valuePropName="checked"
              label={t('schedulerModal.allUsers', 'All Users')}
            >
              <Checkbox onChange={handleAllUsersChange}></Checkbox>
            </Form.Item>
          </Col>
          <Col span={16}>
            <Form.Item name="user_ids" label={t('schedulerModal.assignTo', 'Assign to')}>
              <Select
                mode="multiple"
                placeholder={t('schedulerModal.selectUsers', 'Select users')}
                size="large"
                options={users}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.List name="daily_frequency_slots">
          {(fields, { add, remove }) => (
            <div>
              {fields.map(({ key, name, ...restField }, index) => (
                <Row
                  gutter={16}
                  key={key}
                  align="middle"
                  style={{ marginBlockEnd: 8 }}
                >
                  <Col span={20}>
                    <Form.Item
                      {...restField}
                      name={[name, "time"]}
                      rules={[{ required: true, message: t('schedulerModal.selectTime', 'Select time') }]}
                    >
                      <TimePicker
                        format="HH:mm"
                        style={{ width: "100%" }}
                        size="large"
                      />
                    </Form.Item>
                  </Col>
                  <Col span={4}>
                    {index === 0 ? (
                      <Button
                        type="dashed"
                        icon={<PlusOutlined />}
                        onClick={() => add()}
                        style={{ marginBlockEnd: '1.5rem' }}
                      />
                    ) : (
                      <Button
                        type="dashed"
                        icon={<MinusOutlined />}
                        onClick={() => remove(name)}
                        style={{ marginBlockEnd: '1.5rem' }}
                      />
                    )}
                  </Col>
                </Row>
              ))}
            </div>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
};

export default EventModal;
