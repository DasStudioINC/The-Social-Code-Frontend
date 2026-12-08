import type { CSSProperties } from "react";

type Props = {
  subscriptionType: "BASIC" | "PREMIUM" | string;
};

const subscriptionStyles: Record<string, CSSProperties> = {
  BASIC: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #f5f5f5, #d8d8d8)",
    color: "#333",
    borderRadius: "20px",
    padding: "6px 14px",
    fontSize: "0.8rem",
    fontWeight: 700,
    letterSpacing: "0.5px",
    border: "1px solid #bcbcbc",
    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.12)",
  },
  PREMIUM: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #252525, #000000)",
    color: "#ffd700",
    borderRadius: "20px",
    padding: "6px 14px",
    fontSize: "0.8rem",
    fontWeight: 700,
    letterSpacing: "0.5px",
    border: "1px solid #d4af37",
    boxShadow: "0 2px 8px rgba(212, 175, 55, 0.2)",
  },
};

export const SubscriptionBadge = ({ subscriptionType }: Props) => {
  const normalizedType = subscriptionType?.toUpperCase() ?? "BASIC";

  return (
    <span
      className={`badge subscription-badge ${normalizedType.toLowerCase()}`}
      style={subscriptionStyles[normalizedType] ?? subscriptionStyles.BASIC}
    >
      {normalizedType}
    </span>
  );
};
