
import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import type { UserResponseModel } from "../../users/types";
import type { UserRequestModel } from "../../users/types";
import { getData, postData, putData } from "../../../services/api";
import { saveUser } from "../../../utils/storage";
import ImageViewer from "../../../components/ui/file/ImageViewer";

interface LoginPageProps {
  onLogin: (user: UserResponseModel) => void;
}

type SubscriptionType = UserRequestModel["subscriptionType"];

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
const USERS_URL = `${API_URL}/api/v1/users`;

function LoginPage({ onLogin }: LoginPageProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [userHandle, setUserHandle] = useState("");
  const [password, setPassword] = useState("");

  const [step, setStep] = useState(1);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [userName, setUserName] = useState("");
  const [subscriptionType, setSubscriptionType] = useState<SubscriptionType>(
    "BASIC" as SubscriptionType,
  );

  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState("");

  useEffect(() => {
    if (!profilePicture) {
      setProfilePreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(profilePicture);
    setProfilePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [profilePicture]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await getData<UserResponseModel>(
        `${USERS_URL}/handle/${encodeURIComponent(userHandle.trim())}`,
      );

      saveUser(user);
      onLogin(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleProfileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    const maxSize =
      subscriptionType === "PREMIUM" ? 40 * 1024 * 1024 : 10 * 1024 * 1024;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > maxSize) {
      setError(
        `Your ${subscriptionType.toLowerCase()} account allows profile pictures up to ${
          subscriptionType === "PREMIUM" ? "40MB" : "10MB"
        }.`,
      );
      event.target.value = "";
      return;
    }

    setError("");
    setProfilePicture(file);
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!userHandle.trim() || !userName.trim()) {
      setError("Please enter a user handle and username.");
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(userHandle.trim())) {
      setError(
        "Your user handle can only contain letters, numbers, and underscores.",
      );
      return;
    }

    if (
      profilePicture &&
      profilePicture.size >
        (subscriptionType === "PREMIUM" ? 40 * 1024 * 1024 : 10 * 1024 * 1024)
    ) {
      setError(
        `Your ${subscriptionType.toLowerCase()} account does not support a profile picture this large.`,
      );
      return;
    }

    setLoading(true);

    try {
      const request: UserRequestModel = {
        userHandle: userHandle.trim(),
        userName: userName.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        description: description.trim(),
        subscriptionType,
      };

      await postData(USERS_URL, request);

      if (profilePicture) {
        const formData = new FormData();
        formData.append("file", profilePicture);

        await putData(
          `${USERS_URL}/profile/set/handle`,
          encodeURIComponent(userHandle.trim()),
          formData,
        );
      }

      const savedUser = await getData<UserResponseModel>(
        `${USERS_URL}/handle/${encodeURIComponent(userHandle.trim())}`,
      );

      saveUser(savedUser);
      onLogin(savedUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  function nextStep() {
    setError("");

    if (step === 1 && (!firstName.trim() || !lastName.trim())) {
      setError("Please enter your first and last name.");
      return;
    }

    if (step === 2 && (!email.trim() || !password.trim())) {
      setError("Please enter your email and password.");
      return;
    }

    if (step < 4) {
      setStep((current) => current + 1);
    }
  }

  function previousStep() {
    setError("");

    if (step > 1) {
      setStep((current) => current - 1);
    }
  }

  function returnToLogin() {
    setIsRegistering(false);
    setStep(1);
    setError("");
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand-mark">TSC</div>

        <p className="login-eyebrow">The Social Code</p>

        <div className="login-intro">
          <h1>{isRegistering ? "Create your account" : "Welcome back"}</h1>
          <p>
            {isRegistering
              ? "Join the community and create your profile."
              : "Sign in to continue to your account."}
          </p>
        </div>

        {error && <div className="form-error">{error}</div>}

        {!isRegistering ? (
          <form className="login-form" onSubmit={login}>
            <label htmlFor="login-handle">User handle</label>
            <input
              id="login-handle"
              type="text"
              value={userHandle}
              onChange={(event) => setUserHandle(event.target.value)}
              placeholder="Enter your user handle"
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>

            <p className="login-switch">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(true);
                  setError("");
                }}
              >
                Sign up
              </button>
            </p>
          </form>
        ) : (
          <form className="login-form" onSubmit={register}>
            <div className="signup-progress">
              <span>Step {step} of 4</span>

              <div className="signup-progress-track">
                <div
                  className="signup-progress-fill"
                  style={{ width: `${step * 25}%` }}
                />
              </div>
            </div>

            {step === 1 && (
              <div className="signup-fields">
                <h2 className="signup-step-title">Personal information</h2>

                <label htmlFor="first-name">First name</label>
                <input
                  id="first-name"
                  type="text"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  placeholder="First name"
                  required
                />

                <label htmlFor="last-name">Last name</label>
                <input
                  id="last-name"
                  type="text"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  placeholder="Last name"
                  required
                />
              </div>
            )}

            {step === 2 && (
              <div className="signup-fields">
                <h2 className="signup-step-title">Account information</h2>

                <label htmlFor="signup-email">Email</label>
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Email address"
                  required
                />

                <label htmlFor="signup-password">Password</label>
                <input
                  id="signup-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  required
                />
              </div>
            )}

            {step === 3 && (
              <div className="signup-fields">
                <h2 className="signup-step-title">Tell us about yourself</h2>

                <label htmlFor="signup-description">Account description</label>

                <textarea
                  id="signup-description"
                  className="signup-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Write something about yourself..."
                  maxLength={500}
                  rows={5}
                />

                <span className="signup-character-count">
                  {description.length}/500
                </span>
              </div>
            )}

            {step === 4 && (
              <div className="signup-fields">
                <h2 className="signup-step-title">Set up your profile</h2>

                <div className="signup-profile-preview">
                  {profilePreview ? (
                    <ImageViewer
                      url={profilePreview}
                      alt="Profile picture preview"
                      shape="circle"
                      size={110}
                    />
                  ) : (
                    <div className="signup-default-avatar">
                      <span>No picture selected</span>
                    </div>
                  )}
                </div>

                <label>Profile picture</label>

                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    marginBottom: "8px",
                  }}
                >
                  <input
                    id="profile-picture"
                    type="file"
                    accept="image/*"
                    onChange={handleProfileChange}
                    aria-label="Choose profile picture"
                    style={{
                      position: "absolute",
                      width: "1px",
                      height: "1px",
                      padding: 0,
                      margin: "-1px",
                      overflow: "hidden",
                      clip: "rect(0, 0, 0, 0)",
                      whiteSpace: "nowrap",
                      border: 0,
                    }}
                  />

                  <label
                    htmlFor="profile-picture"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      width: "100%",
                      minHeight: "52px",
                      padding: "12px 16px",
                      boxSizing: "border-box",
                      background: "rgba(45, 100, 180, 0.18)",
                      border: "2px dashed #548bd2",
                      borderRadius: "10px",
                      color: "#dceaff",
                      fontWeight: 600,
                      cursor: "pointer",
                      textAlign: "center",
                    }}
                  >
                    <span style={{ fontSize: "1.3rem" }}>＋</span>
                    {profilePicture ? "Change profile picture" : "Choose profile picture"}
                  </label>

                  <p
                    style={{
                      margin: "8px 0 0",
                      color: profilePicture ? "#9ec8ff" : "#8ea6ca",
                      fontSize: ".85rem",
                      textAlign: "center",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {profilePicture
                      ? `Selected: ${profilePicture.name}`
                      : "Click here to browse your files"}
                  </p>
                </div>

                <p className="signup-file-info">
                  Maximum file size:{" "}
                  {subscriptionType === "PREMIUM" ? "40MB" : "10MB"}
                </p>

                <label htmlFor="signup-handle">User handle</label>
                <input
                  id="signup-handle"
                  type="text"
                  value={userHandle}
                  onChange={(event) => setUserHandle(event.target.value)}
                  placeholder="Your unique handle"
                  required
                />

                <label htmlFor="signup-username">Username</label>
                <input
                  id="signup-username"
                  type="text"
                  value={userName}
                  onChange={(event) => setUserName(event.target.value)}
                  placeholder="Your display name"
                  required
                />

                <label htmlFor="signup-subscription">Subscription</label>

                <select
                  id="signup-subscription"
                  className="signup-subscription"
                  value={subscriptionType}
                  onChange={(event) =>
                    setSubscriptionType(event.target.value as SubscriptionType)
                  }
                >
                  <option value="BASIC" title="Profile pictures up to 10MB">
                    Basic
                  </option>
                  <option value="PREMIUM" title="Profile pictures up to 40MB">
                    Premium
                  </option>
                </select>

                <p className="signup-plan-info">
                  {subscriptionType === "PREMIUM"
                    ? "Premium supports profile pictures up to 40MB."
                    : "Basic supports profile pictures up to 10MB."}
                </p>
              </div>
            )}

            <div className="signup-actions">
              {step > 1 && (
                <button
                  type="button"
                  className="signup-previous"
                  onClick={previousStep}
                  disabled={loading}
                >
                  Previous
                </button>
              )}

              {step < 4 ? (
                <button
                  type="button"
                  className="signup-continue"
                  onClick={nextStep}
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  className="signup-continue"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create account"}
                </button>
              )}
            </div>

            <p className="login-switch signup-return">
              Already have an account?{" "}
              <button type="button" onClick={returnToLogin}>
                Return to login
              </button>
            </p>
          </form>
        )}

        <div className="login-footer">The Social Code - Yurpha Games</div>
      </section>
    </main>
  );
}

export default LoginPage;
