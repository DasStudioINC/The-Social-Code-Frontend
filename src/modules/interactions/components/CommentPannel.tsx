
import { useEffect, useState } from "react";
import { getData } from "../../../services/api";
import UserSmallBanner from "../../../components/ui/UserSmallBanner";
import type { UserResponseModel } from "../../users/types";
import "./styles/CommentPannel.css";

type Comment = {
  userHandle: string;
  comment: string;
};

const URLUSER = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/users`;

function CommentPannel({ userHandle, comment }: Comment) {
  const [userData, setUserData] = useState<UserResponseModel | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchUser() {
      if (!userHandle?.trim()) {
        setUserData(null);
        return;
      }
      try {
        const data = await getData<UserResponseModel>(
          `${URLUSER}/handle/${encodeURIComponent(userHandle)}`,
        );
        if (!cancelled) setUserData(data);
      } catch {
        if (!cancelled) setUserData(null);
      }
    }
    fetchUser();
    return () => { cancelled = true; };
  }, [userHandle]);

  return (
    <article className="cm-panel">
      <UserSmallBanner
        url={`${URLUSER}/profile/get/handle/${userHandle}`}
        handle={userHandle}
        username={userData?.userName}
        scale={0.5}
        fontSize={16}
      />
      <p>{comment}</p>
    </article>
  );
}

export default CommentPannel;
