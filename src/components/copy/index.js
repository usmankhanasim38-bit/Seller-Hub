import { Icon } from "@iconify/react/dist/iconify.js";
import { message } from "antd";
import React from "react";
import { useTranslation } from "react-i18next";

export default function Copy({ e }) {
  const { t } = useTranslation();
  const fallbackCopyTextToClipboard = (text) => {
    if (!text) return;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      message.success(t('copy.fallbackSuccess', 'Text copied to clipboard!'));
    } catch (err) {
      message.error(t('copy.fallbackError', 'Failed to copy text.'));
    }
    document.body.removeChild(textArea);
  };
  return (
    <Icon
      icon="solar:copy-line-duotone"
      onClick={() => {
        fallbackCopyTextToClipboard(e);
        // if (navigator.clipboard) {
        //   navigator.clipboard.writeText(e);
        // }
        message.destroy();
        message.success(t('copy.successMessage', 'Copied to clipboard!'));
      }}
      style={{
        marginLeft: "5px",
        position: "relative",
        top: "2px",
        cursor: "pointer",
      }}
    />
  );
}
