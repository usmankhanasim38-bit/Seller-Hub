import { Button, Form, Input, Modal, Row, Col, Select } from "antd";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const { Option } = Select;
const { TextArea } = Input;

const CategoryModal = ({
  visible,
  onCancel,
  onSubmit,
  data,
}) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  // Dummy platform options
  const platformOptions = [
    { id: 1, name: "Amazon" },
    { id: 2, name: "Shopify" },
    { id: 3, name: "Salla" },
    { id: 4, name: "Zid" },
  ];

  // Dummy marketplace options
  const marketplaceOptions = [
    { id: 1, name: "Amazon US" },
    { id: 2, name: "Amazon UK" },
    { id: 3, name: "Amazon SA" },
    { id: 4, name: "Amazon AE" },
  ];

  // Dummy status options
  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  useEffect(() => {
    if (visible) {
      setLoading(false);
      form.resetFields();
      if (data?.id) {
        // Edit mode - populate form with existing data
        form.setFieldsValue({
          name: data?.name,
          slug: data?.slug,
          platform: data?.platform?.id,
          marketplace: data?.marketplace?.id,
          seller_id: data?.seller_id,
          description: data?.description,
          status: data?.status?.toLowerCase() || "active",
        });
      } else {
        // Create mode - set default values
        form.setFieldsValue({
          status: "active",
        });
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

  // Auto-generate slug from name
  const handleNameChange = (e) => {
    const name = e.target.value;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    form.setFieldsValue({ slug });
  };

  return (
    <Modal
      open={visible}
      title={
        data
          ? t("categoryModal.editCategory", "Edit Category")
          : t("categoryModal.createNewCategory", "Create New Category")
      }
      onCancel={onCancel}
      width={700}
      footer={[
        <Button key="back" onClick={onCancel}>
          {t("buttons.cancel", "Cancel")}
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleOk}
          style={{ marginInlineStart: 8 }}
        >
          {data
            ? t("categoryModal.update", "Update")
            : t("buttons.submit", "Submit")}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="categoryForm">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label={t("categoryModal.name", "Category Name")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.nameRequired",
                    "Please input category name!"
                  ),
                },
                {
                  min: 3,
                  message: t(
                    "categoryModal.nameMinLength",
                    "Name must be at least 3 characters!"
                  ),
                },
                {
                  max: 100,
                  message: t(
                    "categoryModal.nameMaxLength",
                    "Name cannot exceed 100 characters!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "categoryModal.namePlaceholder",
                  "Enter category name"
                )}
                size="large"
                onChange={handleNameChange}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="slug"
              label={t("categoryModal.slug", "Slug")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.slugRequired",
                    "Please input category slug!"
                  ),
                },
                {
                  pattern: /^[a-z0-9-]+$/,
                  message: t(
                    "categoryModal.slugPattern",
                    "Slug can only contain lowercase letters, numbers, and hyphens!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "categoryModal.slugPlaceholder",
                  "category-slug"
                )}
                size="large"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="platform"
              label={t("categoryModal.platform", "Platform")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.platformRequired",
                    "Please select a platform!"
                  ),
                },
              ]}
            >
              <Select
                placeholder={t(
                  "categoryModal.platformPlaceholder",
                  "Select platform"
                )}
                size="large"
              >
                {platformOptions.map((platform) => (
                  <Option key={platform.id} value={platform.id}>
                    {platform.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="marketplace"
              label={t("categoryModal.marketplace", "Marketplace")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.marketplaceRequired",
                    "Please select a marketplace!"
                  ),
                },
              ]}
            >
              <Select
                placeholder={t(
                  "categoryModal.marketplacePlaceholder",
                  "Select marketplace"
                )}
                size="large"
              >
                {marketplaceOptions.map((marketplace) => (
                  <Option key={marketplace.id} value={marketplace.id}>
                    {marketplace.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="seller_id"
              label={t("categoryModal.sellerId", "Seller ID")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.sellerIdRequired",
                    "Please input seller ID!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "categoryModal.sellerIdPlaceholder",
                  "Enter seller ID"
                )}
                size="large"
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="status"
              label={t("categoryModal.status", "Status")}
              rules={[
                {
                  required: true,
                  message: t(
                    "categoryModal.statusRequired",
                    "Please select status!"
                  ),
                },
              ]}
            >
              <Select
                placeholder={t(
                  "categoryModal.statusPlaceholder",
                  "Select status"
                )}
                size="large"
              >
                {statusOptions.map((status) => (
                  <Option key={status.value} value={status.value}>
                    {status.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row>
          <Col span={24}>
            <Form.Item
              name="description"
              label={t("categoryModal.description", "Description")}
              rules={[
                {
                  max: 500,
                  message: t(
                    "categoryModal.descriptionMaxLength",
                    "Description cannot exceed 500 characters!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={4}
                placeholder={t(
                  "categoryModal.descriptionPlaceholder",
                  "Enter category description (optional)"
                )}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default CategoryModal;
