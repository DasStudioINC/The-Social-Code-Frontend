
import { useEffect, useState, type FormEvent } from "react";
import type { PostResponseModel } from "../../../modules/posts/types";
import { useLocation, useNavigate } from "react-router-dom";
import MediaHookUp from "../../../components/ui/file/MediaHookUp";
import UserSmallBanner from "../../../components/ui/UserSmallBanner";
import { getUser } from "../../../utils/storage";
import { getData, postData as sendPost } from "../../../services/api";
import "./PostViewerPage.css";
import CommentListViewer from "../../interactions/components/CommentListViewer";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1`;
const USERS_URL = `${API_URL}/users`;

type CreatorProfile = {
  userHandle: string;
  userName: string;
};

function formatCount(count: number): string {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(count ?? 0);
}

function formatPostDate(value: unknown): string {
  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else if (Array.isArray(value)) {
    date = new Date(Number(value[0]), Number(value[1]) - 1, Number(value[2]));
  } else {
    date = new Date(value as string | number);
  }

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function PostViewerPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const initialPostData = location.state?.postData as
    | PostResponseModel
    | undefined;

  const [postData, setPostData] = useState<PostResponseModel | undefined>(
    initialPostData,
  );

  const [creator, setCreator] = useState<CreatorProfile | null>(null);
  const [creatorLoading, setCreatorLoading] = useState(true);

  const [comment, setComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSuccess, setCommentSuccess] = useState(false);
  const [commentRefresh, setCommentRefresh] = useState(0);

  const [likeCount, setLikeCount] = useState(initialPostData?.likeCount ?? 0);
  const [liked, setLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [likeChecking, setLikeChecking] = useState(true);
  const [likeError, setLikeError] = useState<string | null>(null);

  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followChecking, setFollowChecking] = useState(true);
  const [followError, setFollowError] = useState<string | null>(null);

  const searchTitle = initialPostData?.searchTitle;
  const userHandle = getUser()?.userHandle;

  useEffect(() => {
    let cancelled = false;

    async function loadPostData() {
      if (!searchTitle) {
        setLikeChecking(false);
        return;
      }

      setLikeChecking(true);
      setLikeError(null);

      try {
        const latestPost = await getData<PostResponseModel>(
          `${API_URL}/posts/search/${encodeURIComponent(searchTitle)}`,
        );

        if (!cancelled) {
          setPostData(latestPost);
          setLikeCount(latestPost.likeCount ?? 0);
        }
      } catch (error) {
        if (!cancelled) {
          setLikeError(
            error instanceof Error
              ? `Failed to refresh post information: ${error.message}`
              : "Failed to refresh post information.",
          );
        }
      }

      if (!userHandle) {
        if (!cancelled) {
          setLiked(false);
          setLikeChecking(false);
        }
        return;
      }

      try {
        const params = new URLSearchParams({
          iuh: userHandle,
          puh: initialPostData?.userHandle ?? "",
          searchTitle,
        });

        const isLiked = await getData<boolean>(
          `${API_URL}/interactions/isLike?${params.toString()}`,
        );

        if (!cancelled) {
          setLiked(isLiked);
        }
      } catch (error) {
        if (!cancelled) {
          setLikeError(
            error instanceof Error
              ? error.message
              : "Failed to check like status.",
          );
        }
      } finally {
        if (!cancelled) {
          setLikeChecking(false);
        }
      }
    }

    loadPostData();

    return () => {
      cancelled = true;
    };
  }, [searchTitle, userHandle]);

  useEffect(() => {
    let cancelled = false;

    async function loadCreator() {
      if (!postData?.userHandle) {
        setCreator(null);
        setCreatorLoading(false);
        return;
      }

      setCreatorLoading(true);

      try {
        const profile = await getData<CreatorProfile>(
          `${USERS_URL}/handle/${encodeURIComponent(postData.userHandle)}`,
        );

        if (!cancelled) {
          setCreator(profile);
        }
      } catch {
        if (!cancelled) {
          setCreator(null);
        }
      } finally {
        if (!cancelled) {
          setCreatorLoading(false);
        }
      }
    }

    loadCreator();

    return () => {
      cancelled = true;
    };
  }, [postData?.userHandle]);

  useEffect(() => {
    let cancelled = false;

    async function checkFollowing() {
      const currentUser = getUser()?.userHandle;
      const posterHandle = postData?.userHandle;

      setFollowError(null);

      if (!currentUser || !posterHandle || currentUser === posterHandle) {
        setFollowing(false);
        setFollowChecking(false);
        return;
      }

      setFollowChecking(true);

      try {
        const params = new URLSearchParams({
          iuh: currentUser,
          puh: posterHandle,
        });

        const result = await getData<boolean>(
          `${API_URL}/interactions/isFollowing?${params.toString()}`,
        );

        if (!cancelled) {
          setFollowing(result);
        }
      } catch (error) {
        if (!cancelled) {
          setFollowError(
            error instanceof Error
              ? error.message
              : "Failed to check follow status.",
          );
        }
      } finally {
        if (!cancelled) {
          setFollowChecking(false);
        }
      }
    }

    checkFollowing();

    return () => {
      cancelled = true;
    };
  }, [postData?.userHandle]);

  if (!postData) {
    return (
      <div className="post-viewer-empty">
        <strong>No post selected</strong>
        <span>Go back to the home page and choose a post to view.</span>
      </div>
    );
  }

  const selectedPost = postData;

  const fileUrl = `${API_URL}/posts/search/${encodeURIComponent(selectedPost.searchTitle)}/post`;

  const creatorProfilePictureUrl = creator
    ? `${USERS_URL}/profile/get/handle/${encodeURIComponent(creator.userHandle)}`
    : "";

  const isPostOwner = Boolean(
    userHandle && userHandle === selectedPost.userHandle,
  );

  async function handleLike() {
    const user = getUser();

    if (!user?.userHandle) {
      setLikeError("You must be logged in to like this post.");
      return;
    }

    if (likeLoading || likeChecking) {
      return;
    }

    setLikeLoading(true);
    setLikeError(null);

    const wasLiked = liked;

    try {
      const params = new URLSearchParams({
        iuh: user.userHandle,
        puh: selectedPost.userHandle,
        searchTitle: selectedPost.searchTitle,
      });

      await sendPost(`${API_URL}/interactions/like?${params.toString()}`);

      setLiked(!wasLiked);

      setLikeCount((previousCount) =>
        Math.max(0, previousCount + (wasLiked ? -1 : 1)),
      );
    } catch (error) {
      setLikeError(
        error instanceof Error ? error.message : "Failed to update like.",
      );
    } finally {
      setLikeLoading(false);
    }
  }

  async function handleFollow() {
    const user = getUser();

    if (!user?.userHandle) {
      setFollowError("You must be logged in to follow users.");
      return;
    }

    if (
      followLoading ||
      followChecking ||
      user.userHandle === selectedPost.userHandle
    ) {
      return;
    }

    setFollowLoading(true);
    setFollowError(null);

    const wasFollowing = following;

    try {
      const params = new URLSearchParams({
        iuh: user.userHandle,
        puh: selectedPost.userHandle,
      });

      await sendPost(`${API_URL}/interactions/follow?${params.toString()}`);

      setFollowing(!wasFollowing);
    } catch (error) {
      setFollowError(
        error instanceof Error ? error.message : "Failed to update follow.",
      );
    } finally {
      setFollowLoading(false);
    }
  }

  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedComment = comment.trim();

    if (!trimmedComment) {
      setCommentError("Please enter a comment.");
      return;
    }

    const user = getUser();

    if (!user?.userHandle) {
      setCommentError("You must be logged in to comment.");
      return;
    }

    setCommentLoading(true);
    setCommentError(null);
    setCommentSuccess(false);

    try {
      const params = new URLSearchParams({
        iuh: user.userHandle,
        puh: selectedPost.userHandle,
        searchTitle: selectedPost.searchTitle,
        comment: trimmedComment,
      });

      await sendPost(`${API_URL}/interactions/comment?${params.toString()}`);

      setComment("");
      setCommentSuccess(true);
      setCommentRefresh((previous) => previous + 1);
    } catch (error) {
      setCommentError(
        error instanceof Error ? error.message : "Failed to post comment.",
      );
    } finally {
      setCommentLoading(false);
    }
  }

  return (
    <article className="post-viewer">
      <div className="post-viewer-content">
        <h1 className="post-viewer-title">{selectedPost.postName}</h1>

        <div className="post-viewer-media">
          <MediaHookUp url={fileUrl} />
        </div>

        <div className="desc-panel">
          <div className="post-metadata-row">
            <div className="post-metadata">
              <span>{formatCount(selectedPost.viewCount)} views</span>
              <span className="post-metadata-separator">•</span>
              <span>{formatCount(likeCount)} likes</span>
              <span className="post-metadata-separator">•</span>
              <span>{formatPostDate(selectedPost.postDate)}</span>
            </div>

            <div className="post-viewer-actions">
              {isPostOwner && (
                <button
                  type="button"
                  className="post-edit-button"
                  onClick={() =>
                    navigate(
                      `/post/edit/${encodeURIComponent(selectedPost.searchTitle)}`,
                      {
                        state: {
                          postData: selectedPost,
                        },
                      },
                    )
                  }
                >
                  Edit Post
                </button>
              )}

              <button
                type="button"
                className={`post-like-button ${liked ? "liked" : ""}`}
                onClick={handleLike}
                disabled={likeLoading || likeChecking}
              >
                {likeChecking
                  ? "Checking..."
                  : likeLoading
                    ? "Updating..."
                    : liked
                      ? "♥ Unlike"
                      : "♡ Like"}
              </button>
            </div>
          </div>

          {!creatorLoading && creator && (
            <div className="post-creator">
              <UserSmallBanner
                url={creatorProfilePictureUrl}
                handle={creator.userHandle}
                username={creator.userName}
                onClick={() =>
                  navigate(
                    `/user_profile/${encodeURIComponent(creator.userHandle)}`,
                  )
                }
                scale={0.7}
              />

              {userHandle && userHandle !== selectedPost.userHandle && (
                <button
                  type="button"
                  className={`post-follow-button ${following ? "following" : ""}`}
                  onClick={handleFollow}
                  disabled={followLoading || followChecking}
                >
                  {followChecking
                    ? "Checking..."
                    : followLoading
                      ? "Updating..."
                      : following
                        ? "✓ Following"
                        : "+ Follow"}
                </button>
              )}
            </div>
          )}

          {followError && <p className="post-comment-error">{followError}</p>}

          {likeError && <p className="post-comment-error">{likeError}</p>}

          {selectedPost.description && (
            <p className="post-description">{selectedPost.description}</p>
          )}
        </div>

        <section className="post-comment-section">
          <h2>Comments</h2>

          <form className="post-comment-form" onSubmit={handleCommentSubmit}>
            <textarea
              className="post-comment-input"
              placeholder="Add a comment..."
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                setCommentSuccess(false);
                setCommentError(null);
              }}
              maxLength={2000}
              disabled={commentLoading}
            />

            <div className="post-comment-footer">
              <span className="post-comment-counter">
                {comment.length}/2000
              </span>

              <button
                type="submit"
                className="post-comment-submit"
                disabled={commentLoading || !comment.trim()}
              >
                {commentLoading ? "Posting..." : "Comment"}
              </button>
            </div>

            {commentError && (
              <p className="post-comment-error">{commentError}</p>
            )}

            {commentSuccess && (
              <p className="post-comment-success">Comment posted!</p>
            )}
          </form>

          <div className="post-comments">
            <CommentListViewer
              key={commentRefresh}
              searchTitle={selectedPost.searchTitle}
            />
          </div>
        </section>
      </div>
    </article>
  );
}

export default PostViewerPage;
