import { Icon } from "@iconify/react/dist/iconify.js";
import { message } from "antd";
import React from "react";

export default function Copy({ e }) {
  const fallbackCopyTextToClipboard = (text) => {
    if (!text) return;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      message.success("Text copied to clipboard!");
    } catch (err) {
      message.error("Failed to copy text.");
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
        message.success("Copied to clipboard!");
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
