
import { useEffect, useId, useState } from "react";
import type { MouseEvent } from "react";
import { createPortal } from "react-dom";
import type { PostResponseModel } from "../../../modules/posts/types";
import Seperator from "../Seperator";
import "./PostPannel.css";
import UserSmallBanner from "../UserSmallBanner";
import { useNavigate } from "react-router-dom";
import { getData, deleteData } from "../../../services/api";
import type { UserResponseModel } from "../../../modules/users/types";
import { getUser } from "../../../utils/storage";

type PostProps = {
  postData: PostResponseModel;
  onClick?: () => void;
};

type ContextMenu = {
  x: number;
  y: number;
};

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/users`;
const URLP = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/posts`;

function PostPannel({ postData, onClick }: PostProps) {
  const nav = useNavigate();
  const menuId = useId();

  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const [error, setError] = useState<string>();

  const currentUserHandle = getUser()?.userHandle;
  const isPostOwner = currentUserHandle === postData.userHandle;

  async function openProfile() {
    try {
      const userData = await getData<UserResponseModel>(
        `${URL}/handle/${encodeURIComponent(postData.userHandle)}`,
      );

      if (userData?.userHandle) {
        nav(`/user_profile/${userData.userHandle}`);
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }
  }

  function handleContextMenu(event: MouseEvent<HTMLElement>) {
    window.dispatchEvent(
      new CustomEvent("post-context-menu-open", {
        detail: menuId,
      }),
    );

    if (!isPostOwner) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    setContextMenu({
      x: Math.max(5, Math.min(event.clientX, window.innerWidth - 190)),
      y: Math.max(5, Math.min(event.clientY, window.innerHeight - 80)),
    });
  }

  useEffect(() => {
    function closeContextMenu() {
      setContextMenu(null);
    }

    function handleOtherContextMenu(event: Event) {
      const customEvent = event as CustomEvent<string>;

      if (customEvent.detail !== menuId) {
        closeContextMenu();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeContextMenu();
      }
    }

    window.addEventListener("click", closeContextMenu);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("post-context-menu-open", handleOtherContextMenu);

    return () => {
      window.removeEventListener("click", closeContextMenu);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("post-context-menu-open", handleOtherContextMenu);
    };
  }, [menuId]);

  async function handleDelete() {
    if (!contextMenu || !currentUserHandle) {
      return;
    }

    try {
      await deleteData(
        `${URLP}/delete?searchTitle=${encodeURIComponent(postData.searchTitle)}`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete post.",
      );
    } finally {
      setContextMenu(null);
    }
  }

  return (
    <>
      <article
        className="post-panel"
        onClick={onClick}
        onContextMenu={handleContextMenu}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={(event) => {
          if (onClick && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            onClick();
          }
        }}
      >
        <div onClick={(event) => event.stopPropagation()}>
          <UserSmallBanner
            url={`${URL}/profile/get/handle/${postData.userHandle}`}
            handle={postData.userHandle}
            scale={0.3}
            fontSize={30}
            onClick={openProfile}
          />
        </div>

        <h2>{postData.postName}</h2>

        <div className="post-meta">
          <span>◉ {postData.viewCount} views</span>
          <span>♥ {postData.likeCount} likes</span>
          <span>Uploaded {postData.postDate.toString()}</span>
        </div>

        <Seperator />

        <p>{postData.description}</p>

        {error && <p className="post-error">{error}</p>}
      </article>

      {contextMenu &&
        isPostOwner &&
        createPortal(
          <div
            className="comment-context-menu"
            style={{
              position: "fixed",
              left: contextMenu.x,
              top: contextMenu.y,
              zIndex: 99999,
            }}
            onClick={(event) => event.stopPropagation()}
            onContextMenu={(event) => event.preventDefault()}
          >
            <button
              type="button"
              className="comment-context-menu-delete"
              onClick={handleDelete}
            >
              Delete post
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

export default PostPannel;
