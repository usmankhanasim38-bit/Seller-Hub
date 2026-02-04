import { Button, Form, Input, Modal, Row, Col, Select } from "antd";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

const { Option } = Select;
const { TextArea } = Input;

const BrandModal = ({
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
    { value: true, label: "Active" },
    { value: false, label: "Inactive" },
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
          is_active: data?.is_active ?? true,
        });
      } else {
        // Create mode - set default values
        form.setFieldsValue({
          is_active: true,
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
          ? t("brandModal.editBrand", "Edit Brand")
          : t("brandModal.createNewBrand", "Create New Brand")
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
            ? t("brandModal.update", "Update")
            : t("buttons.submit", "Submit")}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" name="brandForm">
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label={t("brandModal.name", "Brand Name")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.nameRequired",
                    "Please input brand name!"
                  ),
                },
                {
                  min: 2,
                  message: t(
                    "brandModal.nameMinLength",
                    "Name must be at least 2 characters!"
                  ),
                },
                {
                  max: 100,
                  message: t(
                    "brandModal.nameMaxLength",
                    "Name cannot exceed 100 characters!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.namePlaceholder",
                  "Enter brand name"
                )}
                size="large"
                onChange={handleNameChange}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="slug"
              label={t("brandModal.slug", "Slug")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.slugRequired",
                    "Please input brand slug!"
                  ),
                },
                {
                  pattern: /^[a-z0-9-]+$/,
                  message: t(
                    "brandModal.slugPattern",
                    "Slug can only contain lowercase letters, numbers, and hyphens!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.slugPlaceholder",
                  "brand-slug"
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
              label={t("brandModal.platform", "Platform")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.platformRequired",
                    "Please select a platform!"
                  ),
                },
              ]}
            >
              <Select
                placeholder={t(
                  "brandModal.platformPlaceholder",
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
              label={t("brandModal.marketplace", "Marketplace")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.marketplaceRequired",
                    "Please select a marketplace!"
                  ),
                },
              ]}
            >
              <Select
                placeholder={t(
                  "brandModal.marketplacePlaceholder",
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
              label={t("brandModal.sellerId", "Seller ID")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.sellerIdRequired",
                    "Please input seller ID!"
                  ),
                },
              ]}
            >
              <Input
                placeholder={t(
                  "brandModal.sellerIdPlaceholder",
                  "Enter seller ID"
                )}
                size="large"
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="is_active"
              label={t("brandModal.status", "Status")}
              rules={[
                {
                  required: true,
                  message: t(
                    "brandModal.statusRequired",
                    "Please select status!"
                  ),
                },
              ]}
            >
              <Select
                placeholder={t(
                  "brandModal.statusPlaceholder",
                  "Select status"
                )}
                size="large"
              >
                {statusOptions.map((status) => (
                  <Option key={status.value.toString()} value={status.value}>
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
              label={t("brandModal.description", "Description")}
              rules={[
                {
                  max: 500,
                  message: t(
                    "brandModal.descriptionMaxLength",
                    "Description cannot exceed 500 characters!"
                  ),
                },
              ]}
            >
              <TextArea
                rows={4}
                placeholder={t(
                  "brandModal.descriptionPlaceholder",
                  "Enter brand description (optional)"
                )}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default BrandModal;
