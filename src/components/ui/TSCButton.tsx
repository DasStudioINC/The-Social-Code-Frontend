
import { useNavigate } from "react-router-dom";
import { postData } from "../../services/api";
import { useState } from "react";

type TSCButton = {
  t?: "like" | "follow" | "comment" | "Post" | "Back" | "View";
  message?: string;
  iuserhandle?: string;
  puserhandle?: string;
  searchTitle?: string;
  isFollowing?: boolean;
  error?: (errorMessage: string) => void;
  onSuccess?: (isFollowing: boolean) => void;
  onClick?: () => void;
};

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/interactions`;

function TSCButton({
  t,
  message,
  iuserhandle,
  puserhandle,
  isFollowing = false,
  error,
  onSuccess,
  onClick,
}: TSCButton) {
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);

  async function press() {
    if (loading) return;

    try {
      if (t === "follow") {
        setLoading(true);

        await postData(
          `${URL}/follow?iuh=${encodeURIComponent(iuserhandle ?? "")}&puh=${encodeURIComponent(puserhandle ?? "")}`
        );

        onSuccess?.(!isFollowing);
      }

      if (t === "Back") {
        if (onClick) {
          onClick();
        } else {
          nav("/home");
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Error happened while attempting to do ${t}`;

      error?.(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      className={`tsc-action-button ${t === "Back" || (t === "follow" && isFollowing) ? "is-secondary" : "is-primary"}`}
      onClick={press}
      disabled={loading}
      type="button"
    >
      {loading
        ? "Loading..."
        : t === "follow"
          ? isFollowing
            ? "Following"
            : "Follow"
          : message}
    </button>
  );
}

export default TSCButton;
