
import { useState } from "react";
import { postData } from "../../../services/api";
import { getUser } from "../../../utils/storage";

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/posts`;

function UploadPostPage() {
  const user = getUser();

  const [file, setFile] = useState<File | null>(null);
  const [postname, setPostname] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function uploadPost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user?.userHandle) {
      setError("You must be logged in to upload a post.");
      return;
    }

    if (!file) {
      setError("You must select a file.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const query = new URLSearchParams({
        userhandle: user.userHandle,
        postname: postname,
        description: description,
      });

      await postData(`${URL}/upload?${query.toString()}`, formData);

      setSuccess(true);
      setFile(null);
      setPostname("");
      setDescription("");

      const fileInput = document.getElementById("file") as HTMLInputElement | null;
      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload post.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="upload-page">
      <form className="upload-card" onSubmit={uploadPost}>
        <p className="upload-eyebrow">SHARE SOMETHING WITH THE COMMUNITY</p>
        <h1>Upload a post</h1>
        <p className="upload-intro">Add a title, a little context, and choose the file you want to share.</p>

        <div className="upload-field">
          <label htmlFor="postname">Post Name</label>
          <input
            id="postname"
            type="text"
            value={postname}
            onChange={(e) => setPostname(e.target.value)}
          />
        </div>

        <div className="upload-field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="upload-field">
          <label htmlFor="file">File</label>
          <input
            id="file"
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        {file && (
          <div className="selected-file">
            <p>Selected File: {file.name}</p>
            <p>Size: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
            <p>Type: {file.type || "Unknown"}</p>
          </div>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}

        {success && (
          <p className="form-success" role="status">Post uploaded successfully!</p>
        )}

        <button type="submit" disabled={loading || !file}>
          {loading ? "Uploading..." : "Upload Post"}
        </button>
      </form>
    </div>
  );
}

export default UploadPostPage;
