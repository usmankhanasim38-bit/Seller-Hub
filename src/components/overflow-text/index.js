export const MaxLineOver = ({ row }) => {
  const styleMax = {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
    textOverflow: "ellipsis",
    WebkitLineClamp: row || 1,
  };
  return styleMax;
};
