import { useState, useEffect } from "react";
import type { PostResponseModel } from "../../../modules/posts/types";
import { getData, postData } from "../../../services/api";
import PostPannel from "./PostPannel";
import "./PostList.css";
import { useNavigate } from "react-router-dom";

type Props = { userHandle?: string };
const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/posts`;
const URLI = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/interactions`;

function PostListViewBox({ userHandle = "" }: Props) {
  const [posts, setPostsData] = useState<PostResponseModel[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIndex(1);
      setSearchTerm(searchInput.trim());
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    async function fetchPosts() {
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
          setIndex((prev) => Math.max(1, prev - 1));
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
  }, [userHandle, index, searchTerm]);

  async function IncreaseView(searchTitle: string) {
    postData(`${URLI}/view?searchTitle=${searchTitle}`);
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
        <div className="post-pagination">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setIndex((prev) => Math.max(1, prev - 1))}
            disabled={index === 1 || loading}
          >
            Previous
          </button>
          <span>
            Page <strong>{index}</strong>
          </span>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setIndex((prev) => prev + 1)}
            disabled={loading || posts.length === 0}
          >
            Next
          </button>
        </div>
      </div>
      {loading && <p className="list-status">Loading posts…</p>}
      {error && <p className="list-error">{error}</p>}
      {!loading && !error && posts.length === 0 && (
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
