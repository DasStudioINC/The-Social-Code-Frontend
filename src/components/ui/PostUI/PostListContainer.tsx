
import { useState, useEffect } from "react";
import type { PostResponseModel } from "../../../modules/posts/types";
import { getData, postData } from "../../../services/api";
import PostPannel from "./PostPannel";
import "./PostList.css";
import { useNavigate } from "react-router-dom";

type Props = { userHandle?: string };
type PostOrder = "newest" | "oldest";

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/posts`;
const URLI = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/interactions`;

function PostListViewBox({ userHandle = "" }: Props) {
  const [posts, setPostsData] = useState<PostResponseModel[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [index, setIndex] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [order, setOrder] = useState<PostOrder>("newest");
  const [lastIndex, setLastIndex] = useState<number | null>(null);
  const [findingLastIndex, setFindingLastIndex] = useState(false);

  const nav = useNavigate();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIndex(1);
      setLastIndex(null);
      setSearchTerm(searchInput.trim());
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    setLastIndex(null);
    setIndex(1);
  }, [userHandle]);

  useEffect(() => {
    let cancelled = false;

    async function findLastPage() {
      if (order !== "newest" || lastIndex !== null) return;

      setFindingLastIndex(true);
      setError(null);

      try {
        let page = 1;

        while (!cancelled) {
          const query = new URLSearchParams();

          if (userHandle.trim()) query.append("userhandle", userHandle);
          if (searchTerm) query.append("postname", searchTerm);

          query.append("index", page.toString());

          const data = await getData<PostResponseModel[]>(
            `${URL}/filter?${query.toString()}`,
          );

          if (cancelled) return;

          if (data.length === 0) {
            const lastPage = Math.max(1, page - 1);

            setLastIndex(lastPage);
            setIndex(lastPage);
            return;
          }

          page++;
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to find the last page",
          );
        }
      } finally {
        if (!cancelled) {
          setFindingLastIndex(false);
        }
      }
    }

    findLastPage();

    return () => {
      cancelled = true;
    };
  }, [order, lastIndex, userHandle, searchTerm]);

  useEffect(() => {
    let cancelled = false;

    async function fetchPosts() {
      if (order === "newest" && lastIndex === null) return;

      setLoading(true);
      setError(null);

      try {
        const query = new URLSearchParams();

        if (userHandle.trim()) query.append("userhandle", userHandle);
        if (searchTerm) query.append("postname", searchTerm);

        query.append("index", index.toString());

        const data = await getData<PostResponseModel[]>(
          `${URL}/filter?${query.toString()}`,
        );

        if (cancelled) return;

        if (data.length === 0 && index > 1) {
          setIndex((previous) => Math.max(1, previous - 1));
          return;
        }

        setPostsData(data);
      } catch (err) {
        if (cancelled) return;

        setPostsData([]);
        setError(err instanceof Error ? err.message : "Failed to load posts");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchPosts();

    return () => {
      cancelled = true;
    };
  }, [userHandle, index, searchTerm, order, lastIndex]);

  async function IncreaseView(searchTitle: string) {
    await postData(
      `${URLI}/view?searchTitle=${encodeURIComponent(searchTitle)}`,
    );
  }

  function handleNext() {
    if (loading) return;

    if (order === "newest") {
      setIndex((previous) => Math.max(1, previous - 1));
    } else {
      setIndex((previous) => previous + 1);
    }
  }

  function handlePrevious() {
    if (loading) return;

    if (order === "newest") {
      setIndex((previous) =>
        Math.min(lastIndex ?? previous, previous + 1),
      );
    } else {
      setIndex((previous) => Math.max(1, previous - 1));
    }
  }

  function handleOrderChange(newOrder: PostOrder) {
    setPostsData([]);
    setOrder(newOrder);
    setLastIndex(null);
    setIndex(1);
  }

  return (
    <section className="post-list">
      <div className="post-list-toolbar">
        <div className="post-search">
          <span aria-hidden="true">⌕</span>
          <input
            aria-label="Search posts"
            placeholder="Search posts..."
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>

        <div className="post-order">
          <label htmlFor="post-order-select">Order:</label>
          <select
            id="post-order-select"
            value={order}
            onChange={(event) =>
              handleOrderChange(event.target.value as PostOrder)
            }
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <div className="post-pagination">
          <button
            type="button"
            className="secondary-button"
            onClick={handlePrevious}
            disabled={
              loading ||
              findingLastIndex ||
              (order === "newest" && index === lastIndex) ||
              (order === "oldest" && index === 1)
            }
          >
            Previous
          </button>

          <span>
            Page <strong>{index}</strong>
          </span>

          <button
            type="button"
            className="secondary-button"
            onClick={handleNext}
            disabled={
              loading ||
              findingLastIndex ||
              posts.length === 0 ||
              (order === "newest" && index === 1) ||
              (order === "oldest" && index === lastIndex)
            }
          >
            Next
          </button>
        </div>
      </div>

      {(loading || findingLastIndex) && (
        <p className="list-status">
          {findingLastIndex ? "Finding newest posts…" : "Loading posts…"}
        </p>
      )}

      {error && <p className="list-error">{error}</p>}

      {!loading && !findingLastIndex && !error && posts.length === 0 && (
        <div className="empty-posts">
          <strong>No posts found</strong>
          <span>Try another search or check back later.</span>
        </div>
      )}

      {posts.map((post) => (
        <PostPannel
          key={post.searchTitle}
          postData={post}
          onClick={() => {
            IncreaseView(post.searchTitle);
            nav("/post", { state: { postData: post } });
          }}
        />
      ))}
    </section>
  );
}

export default PostListViewBox;
