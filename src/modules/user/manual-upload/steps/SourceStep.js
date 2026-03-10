import React from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Space,
  Typography,
  Divider,
  Alert,
  Tag,
} from "antd";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";

const { TextArea } = Input;
const { Title, Text } = Typography;

function SourceStep({ data, onUpdate }) {
  const { t } = useTranslation();
  const [form] = Form.useForm();

  // Initialize form with existing data
  React.useEffect(() => {
    if (data?.sourceData) {
      form.setFieldsValue({
        questions: data.sourceData.questions || [],
      });
    }
  }, [data, form]);

  const handleRemoveQuestion = (index) => {
    const currentQuestions = form.getFieldValue("questions") || [];
    const newQuestions = currentQuestions.filter((_, i) => i !== index);
    form.setFieldsValue({
      questions: newQuestions,
    });
    onUpdate({
      sourceData: {
        ...data?.sourceData,
        questions: newQuestions,
      },
    });
  };

  const handleFormChange = () => {
    const values = form.getFieldsValue();
    onUpdate({
      sourceData: {
        ...data?.sourceData,
        questions: values.questions || [],
      },
    });
  };

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <div>
          <Title level={4}>
            {t("manualUpload.sourceTitle", "Source Information")}
          </Title>
          <Text type="secondary">
            {t(
              "manualUpload.sourceDescription",
              "Attach questions or notes from the client to this file"
            )}
          </Text>
        </div>

        {data?.uploadedFile && (
          <Alert
            message={
              <Space>
                <Icon icon="solar:file-check-linear" width={16} />
                <span>{data.uploadedFile.name}</span>
              </Space>
            }
            description={`${data.uploadedFile.recordCount?.toLocaleString()} records • ${data.uploadedFile.columns?.length} columns`}
            type="info"
            showIcon={false}
          />
        )}

        <Card
          title={
            <Space>
              <Icon icon="solar:chat-dots-linear" width={20} />
              <span>{t("manualUpload.clientQuestions", "Client Questions & Notes")}</span>
            </Space>
          }
          bordered={false}
        >
          <Form
            form={form}
            layout="vertical"
            onValuesChange={handleFormChange}
            initialValues={{ questions: [""] }}
          >
            <Form.List name="questions">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field, index) => (
                    <Space
                      key={field.key}
                      style={{ display: "flex", marginBottom: 16 }}
                      align="start"
                    >
                      <Form.Item
                        {...field}
                        label={
                          index === 0
                            ? t("manualUpload.question", "Question")
                            : null
                        }
                        style={{ flex: 1, marginBottom: 0 }}
                        rules={[
                          {
                            required: true,
                            message: t(
                              "manualUpload.questionRequired",
                              "Please enter a question or note"
                            ),
                          },
                          {
                            min: 3,
                            message: t(
                              "manualUpload.questionTooShort",
                              "Question must be at least 3 characters"
                            ),
                          },
                        ]}
                      >
                        <TextArea
                          placeholder={t(
                            "manualUpload.questionPlaceholder",
                            "Enter client question or note here..."
                          )}
                          autoSize={{ minRows: 2, maxRows: 6 }}
                        />
                      </Form.Item>
                      <Button
                        type="text"
                        danger
                        icon={<Icon icon="solar:trash-bin-trash-linear" width={16} />}
                        onClick={() => {
                          remove(field.name);
                          handleRemoveQuestion(index);
                        }}
                        style={{ marginTop: index === 0 ? 30 : 0 }}
                      >
                        {t("manualUpload.remove", "Remove")}
                      </Button>
                    </Space>
                  ))}

                  <Form.Item>
                    <Button
                      type="dashed"
                      onClick={() => add()}
                      block
                      icon={<Icon icon="solar:add-circle-linear" width={16} />}
                    >
                      {t("manualUpload.addQuestion", "Add Question")}
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Form>

          <Divider />

          <Alert
            message={t("manualUpload.tip", "Tip")}
            description={t(
              "manualUpload.sourceHint",
              "These questions will be attached to your uploaded data and can help provide context for data analysis and reporting."
            )}
            type="info"
            showIcon
          />
        </Card>

        {data?.sourceData?.questions && data.sourceData.questions.length > 0 && (
          <Card bordered={false}>
            <Space direction="vertical" size="small" style={{ width: "100%" }}>
              <Text strong>
                {t("manualUpload.summary", "Summary")}
              </Text>
              <div>
                <Tag color="blue">
                  {data.sourceData.questions.filter((q) => q && q.trim()).length}{" "}
                  {t("manualUpload.questionsAttached", "questions attached")}
                </Tag>
              </div>
            </Space>
          </Card>
        )}
      </Space>
    </div>
  );
}

export default SourceStep;
