
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import type {
  PostRequestModel,
  PostResponseModel,
} from "../types";

import { getData, putData } from "../../../services/api";
import { getUser } from "../../../utils/storage";

import { LoadingState } from "../../../components/ui/LoadingState";
import { ErrorBanner } from "../../../components/ui/ErrorBanner";

import "./EditPostPage.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1`;
const POSTS_URL = `${API_URL}/posts`;

function EditPostPage() {
  const { searchTitle } = useParams();
  const navigate = useNavigate();

  const currentUserHandle = getUser()?.userHandle ?? "";

  const [postData, setPostData] = useState<PostResponseModel | null>(null);

  const [postName, setPostName] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPost() {
      if (!searchTitle) {
        setError("No post was selected.");
        setLoading(false);
        return;
      }

      if (!currentUserHandle) {
        navigate("/home", { replace: true });
        return;
      }

      try {
        const post = await getData<PostResponseModel>(
          `${POSTS_URL}/search/${encodeURIComponent(searchTitle)}`,
        );

        if (cancelled) return;

        if (post.userHandle !== currentUserHandle) {
          navigate("/post", {
            replace: true,
            state: {
              postData: post,
            },
          });
          return;
        }

        setPostData(post);
        setPostName(post.postName);
        setDescription(post.description ?? "");
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load the post.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPost();

    return () => {
      cancelled = true;
    };
  }, [searchTitle, currentUserHandle, navigate]);

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!postData || !currentUserHandle) {
      setError("You are not allowed to edit this post.");
      return;
    }

    if (postData.userHandle !== currentUserHandle) {
      setError("You can only edit your own posts.");
      return;
    }

    if (!postName.trim()) {
      setError("Post name cannot be empty.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const request: PostRequestModel = {
        userHandle: postData.userHandle,
        postName: postName.trim(),
        description: description.trim(),
        viewCount: postData.viewCount,
        likeCount: postData.likeCount,
      };

      const response = await putData(
        POSTS_URL,
        `update/searchTitle/${encodeURIComponent(postData.searchTitle)}/post`,
        request,
      );

      if (!response.ok) {
        throw new Error(
          (await response.text()) || "Failed to update the post.",
        );
      }

      const updatedPost: PostResponseModel = {
        ...postData,
        postName: request.postName,
        description: request.description,
      };

      navigate("/post", {
        replace: true,
        state: {
          postData: updatedPost,
        },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update the post.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (!postData) {
      navigate("/home", { replace: true });
      return;
    }

    navigate("/post", {
      replace: true,
      state: {
        postData,
      },
    });
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error && !postData) {
    return <ErrorBanner message={error} />;
  }

  if (!postData) {
    return <ErrorBanner message="Post could not be loaded." />;
  }

  return (
    <div className="edit-post-page">
      <div className="edit-post-header">
        <h2>Edit Post</h2>
        <p>Update your post information.</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {success && <p className="edit-post-success">{success}</p>}

      <form onSubmit={handleSave}>
        <div className="edit-post-fields">
          <label>
            Post Name
            <input
              type="text"
              value={postName}
              onChange={(event) => setPostName(event.target.value)}
              required
              maxLength={200}
              disabled={saving}
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={6}
              maxLength={5000}
              disabled={saving}
            />
          </label>
        </div>

        <div className="edit-post-actions">
          <button
            type="button"
            onClick={handleCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button type="submit" disabled={saving || !postName.trim()}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditPostPage;
