import { Input } from "antd";
import { useEffect, useRef, useState } from "react";
import { SearchOutlined } from "@ant-design/icons";

const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

const DebouncedSearch = ({ onDebouncedChange, delay = 500, ...props }) => {
  const [inputValue, setInputValue] = useState("");
  const debouncedValue = useDebounce(inputValue, delay);
  const lastNotifiedValue = useRef("");

  useEffect(() => {
    // Only notify parent if value changed
    if (debouncedValue !== lastNotifiedValue.current) {
      lastNotifiedValue.current = debouncedValue;
      onDebouncedChange(debouncedValue);
    }
  }, [debouncedValue, onDebouncedChange]);

  return (
    <Input
      value={inputValue}
      suffix={<SearchOutlined />}
      onChange={(e) => setInputValue(e.target.value)}
      allowClear
      {...props}
    />
  );
};

export default DebouncedSearch;
