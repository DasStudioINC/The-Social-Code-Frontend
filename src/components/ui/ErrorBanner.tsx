type Props = { message: string };
export const ErrorBanner = ({ message }: Props) => (
  <div
    style={{
      padding: "12px 16px",
      background: "#fff0ee",
      border: "1px solid #e8b4af",
      borderLeft: "4px solid #c45d52",
      borderRadius: "6px",
      color: "#963d35",
    }}
  >
    {message}
  </div>
);
