import { useState } from "react";

type TextBlockProps = {
  text: string;
  previewLines?: number;
};

function TextBlock({ text, previewLines = 3 }: TextBlockProps) {
  const [expanded, setExpanded] = useState(false);
  const isLong = text.length > 140;

  return (
    <div
      style={{
        flex: 1,
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        background: "#051857",
        border: "1px solid #2634f0",
        borderRadius: "13px",
        padding: "10px 12px",
        color: "white",
        fontSize: "13px",
        lineHeight: "1.45",
      }}
    >
      <p
        style={{
          margin: 0,
          overflowWrap: "break-word",
          ...(expanded
            ? {}
            : {
                display: "-webkit-box",
                WebkitLineClamp: previewLines,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }),
        }}
      >
        {text}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          style={{
            marginTop: "6px",
            background: "none",
            border: "none",
            padding: 0,
            color: "#6e98d5",
            fontSize: "12px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}

export default TextBlock;
