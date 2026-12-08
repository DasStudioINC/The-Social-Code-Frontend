import { useEffect, useState } from "react";
import type { InteractionResponseModel } from "../types";
import { getData, deleteData } from "../../../services/api";
import { getUser } from "../../../utils/storage";

import "./styles/CommentListViewer.css";
import CommentPannel from "./CommentPannel";

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/interactions`;

type Comment = {
  searchTitle: string;
};

type ContextMenu = {
  comment: InteractionResponseModel;
  index: number;
  x: number;
  y: number;
};

function CommentListViewer({ searchTitle }: Comment) {
  const [interactionData, setInteractionData] = useState<
    InteractionResponseModel[]
  >([]);

  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deletingComment, setDeletingComment] = useState<number | null>(null);
  const [isPostOwner, setIsPostOwner] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);

  const currentUserHandle = getUser()?.userHandle;

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setError(null);
      setDeleteError(null);
      setLoading(true);
      setInteractionData([]);
      setIsPostOwner(false);
      setContextMenu(null);

      try {
        const data = await getData<InteractionResponseModel[]>(
          `${URL}/filter/comments?searchTitle=${encodeURIComponent(searchTitle)}`,
        );

        if (!cancelled) {
          setInteractionData(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load comments",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [searchTitle]);

  useEffect(() => {
    let cancelled = false;

    async function checkPostOwner() {
      const posterHandle = interactionData[0]?.posterUserhandle;

      if (!currentUserHandle || !posterHandle) {
        setIsPostOwner(false);
        return;
      }

      try {
        const params = new URLSearchParams({
          iuh: currentUserHandle,
          puh: posterHandle,
        });

        const result = await getData<boolean>(
          `${URL}/isComment?${params.toString()}`,
        );

        if (!cancelled) {
          setIsPostOwner(result);
        }
      } catch {
        if (!cancelled) {
          setIsPostOwner(false);
        }
      }
    }

    checkPostOwner();

    return () => {
      cancelled = true;
    };
  }, [interactionData, currentUserHandle]);

  useEffect(() => {
    function closeContextMenu() {
      setContextMenu(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeContextMenu();
      }
    }

    window.addEventListener("click", closeContextMenu);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("click", closeContextMenu);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function handleContextMenu(
    event: React.MouseEvent<HTMLDivElement>,
    data: InteractionResponseModel,
    index: number,
  ) {
    const isOwnComment = data.interactedUserhandle === currentUserHandle;
    const canDelete = isOwnComment || isPostOwner;

    if (!canDelete) {
      return;
    }

    event.preventDefault();

    setContextMenu({
      comment: data,
      index,
      x: Math.min(event.clientX, window.innerWidth - 190),
      y: Math.min(event.clientY, window.innerHeight - 80),
    });
  }

  async function handleDelete() {
    if (!contextMenu || !currentUserHandle || deletingComment !== null) {
      return;
    }

    const { comment, index } = contextMenu;

    const isOwnComment = comment.interactedUserhandle === currentUserHandle;

    if (!isOwnComment && !isPostOwner) {
      setContextMenu(null);
      return;
    }

    setDeletingComment(index);
    setDeleteError(null);
    setContextMenu(null);

    try {
      const params = new URLSearchParams({
        cmid: comment.cmid.toString(),
      });

      await deleteData(`${URL}/comment/del?${params.toString()}`);

      setInteractionData((previous) =>
        previous.filter((_, currentIndex) => currentIndex !== index),
      );
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete comment.",
      );
    } finally {
      setDeletingComment(null);
    }
  }

  if (loading) {
    return <div>Loading comments...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (interactionData.length === 0) {
    return <div className="empty">No Comments Have Been Left On This Post</div>;
  }

  return (
    <div className="bg">
      {deleteError && <p className="comment-delete-error">{deleteError}</p>}

      {interactionData.map((data, index) => (
        <div
          className="comment-list-item"
          key={`${data.cmid}-${index}`}
          onContextMenu={(event) => handleContextMenu(event, data, index)}
        >
          <CommentPannel
            userHandle={data.interactedUserhandle}
            comment={data.content}
          />

          {deletingComment === index && (
            <span className="comment-deleting">Deleting...</span>
          )}
        </div>
      ))}

      {contextMenu && (
        <div
          className="comment-context-menu"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
          }}
          onClick={(event) => event.stopPropagation()}
          onContextMenu={(event) => event.preventDefault()}
        >
          <button
            type="button"
            className="comment-context-menu-delete"
            onClick={handleDelete}
            disabled={deletingComment !== null}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v5" />
              <path d="M14 11v5" />
            </svg>
            Delete comment
          </button>
        </div>
      )}
    </div>
  );
}

export default CommentListViewer;
