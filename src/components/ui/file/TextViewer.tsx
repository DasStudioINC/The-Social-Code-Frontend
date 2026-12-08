import { useEffect, useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import "./styles/TextViewer.css";

type TextViewerProp = {
  url: string;
  sourceUrl: string;
  contentType: string;
};

type DetectedLanguage = {
  language: string;
  isCode: boolean;
};

const EXTENSION_LANGUAGES: Record<string, string> = {
  js: "javascript",
  jsx: "jsx",
  ts: "typescript",
  tsx: "tsx",
  java: "java",
  py: "python",
  cs: "csharp",
  cpp: "cpp",
  c: "c",
  h: "c",
  hpp: "cpp",
  html: "markup",
  htm: "markup",
  css: "css",
  scss: "scss",
  json: "json",
  xml: "markup",
  sql: "sql",
  php: "php",
  rb: "ruby",
  go: "go",
  rs: "rust",
  sh: "bash",
  bash: "bash",
  ps1: "powershell",
  yml: "yaml",
  yaml: "yaml",
  md: "markdown",
  kt: "kotlin",
  swift: "swift",
  dart: "dart",
  lua: "lua",
  r: "r",
  txt: "",
};

function getExtension(url: string): string {
  try {
    const pathname = new URL(url, window.location.origin).pathname;
    const filename = pathname.split("/").pop() ?? "";
    const dotIndex = filename.lastIndexOf(".");

    return dotIndex >= 0 ? filename.substring(dotIndex + 1).toLowerCase() : "";
  } catch {
    return "";
  }
}

function detectLanguage(content: string, sourceUrl: string): DetectedLanguage {
  const extension = getExtension(sourceUrl);

  if (extension === "txt") {
    return { language: "", isCode: false };
  }

  const extensionLanguage = EXTENSION_LANGUAGES[extension];

  if (extensionLanguage) {
    return {
      language: extensionLanguage,
      isCode: true,
    };
  }

  const trimmed = content.trim();

  if (!trimmed) {
    return { language: "", isCode: false };
  }

  if (/^(def |async def |class |from \w+ import |import \w+)/m.test(trimmed)) {
    return { language: "python", isCode: true };
  }

  if (
    /^(#!.*python|@(?:app|router)\.|if __name__\s*==\s*["']__main__["']|print\s*\()/m.test(
      trimmed,
    ) ||
    /^\s*(elif|except|finally|pass|raise|yield)\b/m.test(trimmed)
  ) {
    return { language: "python", isCode: true };
  }

  if (
    (trimmed.startsWith("{") || trimmed.startsWith("[")) &&
    (trimmed.includes(":") || trimmed.includes("}"))
  ) {
    try {
      JSON.parse(trimmed);
      return { language: "json", isCode: true };
    } catch {}
  }

  if (/<!DOCTYPE html|<html[\s>]|<head[\s>]|<body[\s>]/i.test(trimmed)) {
    return { language: "markup", isCode: true };
  }

  if (
    /^(package\s+[\w.]+|public class|private class|class |interface |enum |namespace )/m.test(
      trimmed,
    ) &&
    !/^(def |async def |from \w+ import |import \w+)/m.test(trimmed)
  ) {
    if (
      /\b(public|private|protected)\s+(static\s+)?(void|int|String|boolean)\b/.test(
        trimmed,
      )
    ) {
      return { language: "java", isCode: true };
    }

    if (
      /^import\s+.*from\s+["']|^const\s+\w+\s*=|^function\s+\w+/m.test(trimmed)
    ) {
      return { language: "javascript", isCode: true };
    }

    return { language: "java", isCode: true };
  }

  if (
    /^(SELECT|INSERT INTO|UPDATE\s+\w+|CREATE TABLE|DELETE FROM)\b/im.test(
      trimmed,
    )
  ) {
    return { language: "sql", isCode: true };
  }

  if (
    /^(const|let|var|function|export|import|interface|type)\s/m.test(trimmed) ||
    /=>\s*[{(]/.test(trimmed)
  ) {
    return { language: "javascript", isCode: true };
  }

  if (
    /^(#include|using namespace|int main\s*\(|void main\s*\()/m.test(trimmed)
  ) {
    return { language: "cpp", isCode: true };
  }

  if (/^\s*[\w-]+\s*:\s*[^/]+;/m.test(trimmed) && /[{}]/.test(trimmed)) {
    return { language: "css", isCode: true };
  }

  if (
    /[{};]/.test(trimmed) &&
    /^\s*(public|private|protected|static|return|if|else|for|while|class|function|const|let|var)\b/m.test(
      trimmed,
    )
  ) {
    return { language: "javascript", isCode: true };
  }

  return { language: "", isCode: false };
}

function TextViewer({ url, sourceUrl }: TextViewerProp) {
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("");
  const [isCode, setIsCode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadText() {
      setLoading(true);
      setError(null);
      setContent("");

      try {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Failed to load file: HTTP ${response.status}`);
        }

        const text = await response.text();

        if (cancelled) return;

        const detected = detectLanguage(text, sourceUrl);

        setContent(text);
        setLanguage(detected.language);
        setIsCode(detected.isCode);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to read text file",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadText();

    return () => {
      cancelled = true;
    };
  }, [url, sourceUrl]);

  if (loading) {
    return <div className="text-viewer-message">Loading text file...</div>;
  }

  if (error) {
    return <div className="text-viewer-message text-viewer-error">{error}</div>;
  }

  if (isCode) {
    return (
      <div className="text-viewer">
        <div className="text-viewer-header">
          <span>{language.toUpperCase()}</span>
          <span>{content.split("\n").length} lines</span>
        </div>

        <div className="text-viewer-code">
          <SyntaxHighlighter
            language={language}
            style={oneDark}
            showLineNumbers
            wrapLines
            wrapLongLines
            customStyle={{
              margin: 0,
              padding: "20px 0",
              background: "transparent",
              fontSize: "14px",
              lineHeight: "1.6",
              minHeight: "100%",
            }}
            lineNumberStyle={{
              minWidth: "50px",
              paddingRight: "18px",
              color: "#777",
              textAlign: "right",
              userSelect: "none",
            }}
            codeTagProps={{
              style: {
                fontFamily: "Consolas, Monaco, monospace",
              },
            }}
          >
            {content}
          </SyntaxHighlighter>
        </div>
      </div>
    );
  }

  return (
    <div className="text-viewer">
      <div className="text-viewer-header">
        <span>TEXT FILE</span>
        <span>{content.split("\n").length} lines</span>
      </div>

      <div className="text-viewer-plain">
        <pre>{content}</pre>
      </div>
    </div>
  );
}

export default TextViewer;
