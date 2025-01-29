import { Button, Form, Input, Modal, Upload } from "antd";
import React, { useEffect, useState } from "react";
import { UserOutlined, LoadingOutlined, PlusOutlined } from "@ant-design/icons";
import { ORIGIN } from "../../../config";

const UserModal = ({
  visible,
  onCancel,
  onSubmit,
  initialValues,
  fileList,
  setFileList,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setLoading(false);
      form.resetFields();
      form.setFieldsValue(initialValues || { user_type: 2 });
      if (initialValues?.photo) {
        const imageUrl = `${ORIGIN}${initialValues?.photo}`;

        setFileList([
          {
            uid: "-1",
            name: "image.png",
            status: "done",
            url: imageUrl,
          },
        ]);
      }
    }
  }, [visible, form, initialValues]);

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

    // if (file.status === "done" || file.status === "uploading") {
    //   const base64 = await getBase64(file.originFileObj);

    // }
  };

  const handleRemove = async (file) => {
    setFileList([]);
  };

  const uploadButton = (
    <div>
      {<PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </div>
  );

  return (
    <Modal
      visible={visible}
      title={initialValues ? "Edit User" : "Create a New User"}
      onCancel={onCancel}
      footer={[
        <Button key="back" onClick={onCancel}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleOk}
        >
          {initialValues ? "Update" : "Submit"}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="userForm">
        <Form.Item
          name="photo"
          label="Profile Picture"
          // rules={[{ required: true, message: "Please input your name!" }]}
        >
          <Upload
            listType="picture-card"
            fileList={fileList}
            name="photo"
            beforeUpload={() => false} // Prevent automatic upload
            accept=".png, .jpg, .jpeg"
            // onPreview={handlePreview}
            onChange={handleUpload}
            onRemove={handleRemove}
          >
            {fileList.length >= 1 ? null : uploadButton}
          </Upload>
        </Form.Item>

        <Form.Item
          name="first_name"
          label="First Name"
          rules={[{ required: true, message: "Please input your name!" }]}
        >
          <Input placeholder="Enter your first name" />
        </Form.Item>

        <Form.Item
          name="last_name"
          label="Last Name"
          rules={[{ required: true, message: "Please input your name!" }]}
        >
          <Input placeholder="Enter your last name" />
        </Form.Item>
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Please input your email!" },
            { type: "email", message: "Please enter a valid email!" },
          ]}
        >
          <Input placeholder="Enter your email" />
        </Form.Item>

        <Form.Item
          name="contact_no"
          label="Contact Number"
          rules={[
            {
              required: true,
              message: "Please enter your Contact number!",
            },
            {
              pattern: /^\+?[0-9\s]*$/,
              message: "Invalid Contact number",
            },
          ]}
        >
          <Input placeholder="Enter your contact number" />
        </Form.Item>

        {!initialValues && (
          <>
            <Form.Item
              name="password"
              label="Password"
              rules={[
                { required: true, message: "Please input your password!" },
              ]}
            >
              <Input.Password placeholder="Enter your password" />
            </Form.Item>
            <Form.Item
              name="confirm_password"
              label="Confirm Password"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Please confirm your password!" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Passwords do not match!"));
                  },
                }),
              ]}
            >
              <Input.Password placeholder="Confirm your password" />
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  );
};

export default UserModal;
