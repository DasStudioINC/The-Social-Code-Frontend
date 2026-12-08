
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import type { UserResponseModel } from "../types";

import { getData } from "../../../services/api";

import { ErrorBanner } from "../../../components/ui/ErrorBanner";
import { LoadingState } from "../../../components/ui/LoadingState";
import UserSmallBanner from "../../../components/ui/UserSmallBanner";
import UserInfoBanner from "../../../components/ui/UserInfoBanner";
import TSCButton from "../../../components/ui/TSCButton";
import { SubscriptionBadge } from "../../../components/ui/SubscriptionBadge";
import { getUser } from "../../../utils/storage";
import Seperator from "../../../components/ui/Seperator";
import PostListViewBox from "../../../components/ui/PostUI/PostListContainer";

import "../UserProfilePage.css";

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/users`;
const INTERACTION_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/interactions`;

function UserProfilePage() {
  const { userHandle } = useParams();
  const nav = useNavigate();
  const location = useLocation();

  const currentUserHandle = getUser()?.userHandle ?? "";

  const [userData, setUserData] = useState<UserResponseModel | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isOwnProfile = currentUserHandle === userData?.userHandle;

  useEffect(() => {
    let cancelled = false;

    async function fetchUser() {
      if (!userHandle?.trim()) {
        setUserData(null);
        setIsFollowing(false);
        setError("No user handle provided.");
        return;
      }

      setLoading(true);
      setError(null);
      setUserData(null);
      setIsFollowing(false);

      try {
        const query = new URLSearchParams({
          iuh: currentUserHandle,
          puh: userHandle,
        });

        const [data, following] = await Promise.all([
          getData<UserResponseModel>(
            `${URL}/handle/${encodeURIComponent(userHandle)}`,
          ),
          currentUserHandle && currentUserHandle !== userHandle
            ? getData<boolean>(
                `${INTERACTION_URL}/isFollowing?${query.toString()}`,
              )
            : Promise.resolve(false),
        ]);

        if (!cancelled) {
          setUserData(data);
          setIsFollowing(following);
        }
      } catch (err) {
        if (!cancelled) {
          setUserData(null);
          setError(err instanceof Error ? err.message : "Failed to load User");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchUser();

    return () => {
      cancelled = true;
    };
  }, [userHandle, currentUserHandle]);

  function handleFollowSuccess(following: boolean) {
    setIsFollowing(following);

    setUserData((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        followerCount: Math.max(
          0,
          previous.followerCount + (following ? 1 : -1),
        ),
      };
    });
  }

  function handleBack() {
    const previousLocation = location.state?.previousLocation;

    if (
      previousLocation &&
      typeof previousLocation === "string" &&
      !previousLocation.includes("/edit")
    ) {
      nav(previousLocation);
      return;
    }

    nav("/home", { replace: true });
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorBanner message={error} />;
  }

  if (!userData) {
    return <div>No User selected.</div>;
  }

  return (
    <div className="grid">
      <div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "16px",
            flexWrap: "wrap",
          }}
        >
          <SubscriptionBadge subscriptionType={userData.subscriptionType} />

          {isOwnProfile && (
            <Link
              to={`/user_profile/${encodeURIComponent(userData.userHandle)}/edit`}
              state={{
                previousLocation: location.pathname,
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "7px 14px",
                borderRadius: "6px",
                border: "1px solid #555",
                backgroundColor: "#222",
                color: "white",
                fontWeight: "bold",
                fontSize: "0.85rem",
                textDecoration: "none",
              }}
            >
              Edit Profile
            </Link>
          )}
        </div>

        <div className="top">
          <UserSmallBanner
            url={`${URL}/profile/get/handle/${userData.userHandle}`}
            handle={userData.userHandle}
            username={userData.userName}
          />

          <div>
            <UserInfoBanner
              message="Follower Count"
              value={userData.followerCount}
            />

            <UserInfoBanner
              message="Post Count"
              value={userData.postCount}
              bgc="#034d8e"
            />
          </div>

          {currentUserHandle && currentUserHandle !== userData.userHandle && (
            <TSCButton
              t="follow"
              iuserhandle={currentUserHandle}
              puserhandle={userData.userHandle}
              isFollowing={isFollowing}
              onSuccess={handleFollowSuccess}
            />
          )}

          <TSCButton t="Back" message="BACK" onClick={handleBack} />
        </div>

        <div className="desc">
          <h4>{userData.description}</h4>
        </div>

        <Seperator color="#222" />

        <PostListViewBox
          key={userData.userHandle}
          userHandle={userData.userHandle}
        />
      </div>
    </div>
  );
}

export default UserProfilePage;
