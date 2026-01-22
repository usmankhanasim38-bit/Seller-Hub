import { Button, Form, Input, Modal, Upload, Row, Col, Select } from "antd";
import React, { useEffect, useState } from "react";
import { UserOutlined, LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { ORIGIN } from "../../../config";
import { PhoneInput } from "react-international-phone";
import { useTranslation } from "react-i18next";

const UserModal = ({
  visible,
  onCancel,
  onSubmit,
  data,
  fileList,
  setFileList,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setLoading(false);
      form.resetFields();
      if (data?.id) {
        form.setFieldsValue({
          first_name: data?.first_name,
          last_name: data?.last_name,
          email: data?.email,
          contact_no: data?.contact_no || "",
        });
        if (data?.photo) {
          const imageUrl = `${ORIGIN}${data?.photo}`;
          setFileList([
            {
              uid: "-1",
              name: "image.png",
              status: "done",
              url: imageUrl,
            },
          ]);
        }
      } else {
        form.setFieldsValue({
          user_type: 2,
        });
        setFileList([]);
      }
    }
  }, [visible, form, data]);

  const handleOk = () => {
    form
      .validateFields()
      .then((values) => {
        setLoading(true);
        onSubmit(values);
      })
      .catch((info) => {
        console.log("Validation Failed:", info);
      });
  };

  const handleUpload = async ({ file, fileList: newFileList }) => {
    setFileList(newFileList);
  };

  const handleRemove = async (file) => {
    setFileList([]);
  };

  const uploadButton = (
    <div>
      {<PlusOutlined />}
      <div style={{ marginBlockStart: 8 }}>{t('userModal.upload', 'Upload')}</div>
    </div>
  );

  return (
    <Modal
      open={visible}
      title={data ? t('userModal.editUser', 'Edit User') : t('userModal.createNewUser', 'Create a New User')}
      onCancel={onCancel}
      footer={[
        <Button key="back" onClick={onCancel}>
          {t('buttons.cancel', 'Cancel')}
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleOk}
          style={{ marginInlineStart: 8 }}
        >
          {data ? t('userModal.update', 'Update') : t('buttons.submit', 'Submit')}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="userForm">
        <Form.Item name="photo" label="Profile Picture">
          <Upload
            listType="picture-card"
            fileList={fileList}
            name="photo"
            beforeUpload={() => false}
            accept=".png, .jpg, .jpeg"
            onChange={handleUpload}
            onRemove={handleRemove}
          >
            {fileList.length >= 1 ? null : uploadButton}
          </Upload>
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="first_name"
              label={t('userModal.firstName', 'First Name')}
              rules={[{ required: true, message: t('userModal.firstNameRequired', 'Please input your name!') }]}
            >
              <Input placeholder={t('userModal.firstNamePlaceholder', 'Enter your first name')} size="large" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="last_name"
              label={t('userModal.lastName', 'Last Name')}
              rules={[{ required: true, message: t('userModal.lastNameRequired', 'Please input your name!') }]}
            >
              <Input placeholder={t('userModal.lastNamePlaceholder', 'Enter your last name')} size="large" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="email"
              label={t('userModal.email', 'Email')}
              rules={[
                { required: true, message: t('userModal.emailRequired', 'Please input your email!') },
                { type: "email", message: t('userModal.emailInvalid', 'Please enter a valid email!') },
              ]}
            >
              <Input placeholder={t('userModal.emailPlaceholder', 'Enter your email')} size="large" />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="contact_no"
              label={t('userModal.contactNumber', 'Contact Number')}
              rules={[
                {
                  required: true,
                  message: t('userModal.contactRequired', 'Please enter your contact number!'),
                },
                // {
                //   min: 10,
                //   message: "Contact number must be at least 10 digits!",
                // },
              ]}
            >
              <PhoneInput
                defaultCountry="sa"
                disableDialCodePrefill={true}
                placeholder={t('userModal.contactPlaceholder', 'Enter your contact number')}
                value={form.getFieldValue("contact_no") || ""}
                onChange={(phone) => form.setFieldsValue({ contact_no: phone })}
                inputStyle={{ width: "100%", textAlign: "inherit" }}
                className="custom-phone-input"
              />
            </Form.Item>
          </Col>
        </Row>

        {!data && (
          <>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="password"
                  label={t('userModal.password', 'Password')}
                  rules={[
                    { required: true, message: t('userModal.passwordRequired', 'Please input your password!') },
                  ]}
                >
                  <Input.Password placeholder={t('userModal.passwordPlaceholder', 'Enter your password')} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="confirm_password"
                  label={t('userModal.confirmPassword', 'Confirm Password')}
                  dependencies={["password"]}
                  rules={[
                    {
                      required: true,
                      message: t('userModal.confirmPasswordRequired', 'Please confirm your password!'),
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("password") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error(t('userModal.passwordMismatch', 'Passwords do not match!'))
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password placeholder={t('userModal.confirmPasswordPlaceholder', 'Confirm your password')} />
                </Form.Item>
              </Col>
            </Row>
          </>
        )}
      </Form>
    </Modal>
  );
};

export default UserModal;
