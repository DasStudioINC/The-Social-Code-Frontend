
import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import type {
  UserRequestModel,
  UserResponseModel,
  SubscriptionType,
} from "../types";

import { getData, putData } from "../../../services/api";
import { getUser, saveUser } from "../../../utils/storage";

import { LoadingState } from "../../../components/ui/LoadingState";
import { ErrorBanner } from "../../../components/ui/ErrorBanner";

const USERS_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/users`;

function EditUserPage() {
  const { userHandle } = useParams();
  const nav = useNavigate();

  const currentUser = getUser();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [userName, setUserName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [description, setDescription] = useState("");
  const [subscriptionType, setSubscriptionType] =
    useState<SubscriptionType>("BASIC");

  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      if (
        !userHandle ||
        !currentUser ||
        currentUser.userHandle !== userHandle
      ) {
        setError("You can only edit your own profile.");
        setLoading(false);
        return;
      }

      try {
        const user = await getData<UserResponseModel>(
          `${USERS_URL}/handle/${encodeURIComponent(userHandle)}`,
        );

        if (cancelled) return;

        setUserName(user.userName);
        setFirstName(user.firstName);
        setLastName(user.lastName);
        setEmail(user.email);
        setDescription(user.description);
        setSubscriptionType(user.subscriptionType);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load user.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, [userHandle]);

  useEffect(() => {
    if (!profilePicture) {
      setProfilePreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(profilePicture);
    setProfilePreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [profilePicture]);

  function handleProfileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const maxSize =
      subscriptionType === "PREMIUM" ? 40 * 1024 * 1024 : 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setError(
        `Your profile picture exceeds the ${
          subscriptionType === "PREMIUM" ? "40MB" : "10MB"
        } upload limit.`,
      );
      event.target.value = "";
      return;
    }

    setError("");
    setProfilePicture(file);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!userHandle || !currentUser || currentUser.userHandle !== userHandle) {
      setError("You can only edit your own profile.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const request: Omit<UserRequestModel, "password"> & {
        password?: string;
      } = {
        userHandle,
        userName,
        firstName,
        lastName,
        email,
        description,
        subscriptionType,
        password: password.trim() ? password : undefined,
      };

      const response = await putData(
        USERS_URL,
        `handle/${encodeURIComponent(userHandle)}`,
        request,
      );

      if (!response.ok) {
        throw new Error(
          (await response.text()) || "Failed to update your account.",
        );
      }

      let updatedUser: UserResponseModel = await response.json();

      if (profilePicture) {
        const formData = new FormData();
        formData.append("file", profilePicture);

        const profileResponse = await putData(
          `${USERS_URL}/profile/set`,
          `handle/${encodeURIComponent(userHandle)}`,
          formData,
        );

        if (!profileResponse.ok) {
          throw new Error(
            (await profileResponse.text()) ||
              "Your account was updated, but the profile picture upload failed.",
          );
        }
      }

      if (currentUser.userHandle === updatedUser.userHandle) {
        saveUser(updatedUser);
      }

      setSuccess("Your profile has been updated successfully.");
      setPassword("");
      setProfilePicture(null);

      nav(`/user_profile/${encodeURIComponent(updatedUser.userHandle)}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error && !userHandle) {
    return <ErrorBanner message={error} />;
  }

  if (!currentUser || currentUser.userHandle !== userHandle) {
    return <ErrorBanner message="You can only edit your own profile." />;
  }

  return (
    <div className="edit-user-page">
      <div className="edit-user-header">
        <h2>Edit Profile</h2>
        <p>Update your account information.</p>
      </div>

      {error && <ErrorBanner message={error} />}

      {success && (
        <div
          style={{
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "6px",
            backgroundColor: "#d4edda",
            color: "#155724",
          }}
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="edit-user-fields">
          <label>
            Username
            <input
              type="text"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
              required
            />
          </label>

          <label>
            First Name
            <input
              type="text"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              required
            />
          </label>

          <label>
            Last Name
            <input
              type="text"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Leave blank to keep your current password"
              autoComplete="new-password"
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={5}
            />
          </label>

          <label>
            Subscription Type
            <select
              value={subscriptionType}
              onChange={(event) =>
                setSubscriptionType(event.target.value as SubscriptionType)
              }
            >
              <option value="BASIC" title="Maximum profile picture size: 10MB">
                Basic
              </option>
              <option
                value="PREMIUM"
                title="Maximum profile picture size: 40MB"
              >
                Premium
              </option>
            </select>
            <small>
              Basic: 10MB profile picture limit. Premium: 40MB profile picture
              limit.
            </small>
          </label>

          <label>
            Profile Picture
            <input
              type="file"
              accept="image/*"
              onChange={handleProfileChange}
            />
          </label>

          {profilePreview && (
            <div className="edit-user-preview">
              <p>New Profile Picture Preview</p>
              <img
                src={profilePreview}
                alt="Profile picture preview"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "50%",
                }}
              />
            </div>
          )}
        </div>

        <div className="edit-user-actions">
          <button
            type="button"
            onClick={() => nav(`/user_profile/${userHandle}`)}
            disabled={saving}
          >
            Cancel
          </button>

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditUserPage;
