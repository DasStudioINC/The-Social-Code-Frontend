import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUser, removeUser } from "../../utils/storage";
import LoginPage from "../../modules/login/pages/LoginPage";

import { deleteData } from "../../services/api";

import "./Layout.css";
import type { UserResponseModel } from "../../modules/users/types";
import UserSmallBanner from "./UserSmallBanner";

const URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/v1/users`;

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserResponseModel | null>(() => getUser());
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const menuWrapperRef = useRef<HTMLDivElement | null>(null);
  const nav = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuWrapperRef.current &&
        !menuWrapperRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  if (!user) {
    return <LoginPage onLogin={(loggedInUser) => setUser(loggedInUser)} />;
  }

  const goTo = (path: string) => {
    setMenuOpen(false);
    nav(path);
  };

  const handleLogout = () => {
    setMenuOpen(false);

    removeUser();
    setUser(null);
    nav("/home");
  };

  const handleDeleteUser = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete your account? This action cannot be undone.",
    );

    if (!confirmed) return;

    setDeleting(true);

    try {
      await deleteData(`${URL}/handle/${encodeURIComponent(user.userHandle)}`);

      removeUser();
      setUser(null);
      setMenuOpen(false);
      nav("/home");
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Failed to delete your account.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="parent">
      <header className="top_header">
        <Link to="/home">
          <h1>The Social Code</h1>
        </Link>

        <div className="tabs">
          <Link to="/home">HOME</Link>

          <div className="user_menu_wrapper" ref={menuWrapperRef}>
            <UserSmallBanner
              url={`${URL}/profile/get/handle/${user.userHandle}`}
              handle={user.userHandle}
              scale={0.3}
              fontSize={30}
              onClick={() => setMenuOpen((prev) => !prev)}
            />

            {menuOpen && (
              <div className="user_dropdown" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="user_dropdown_item"
                  onClick={() => goTo(`/user_profile/${user.userHandle}`)}
                >
                  Profile
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="user_dropdown_item"
                  onClick={() => goTo(`/uploader/uh/${user.userHandle}`)}
                >
                  Upload
                </button>

                <div className="user_dropdown_divider" />

                <button
                  type="button"
                  role="menuitem"
                  className="user_dropdown_item user_dropdown_danger"
                  onClick={handleLogout}
                >
                  Log out
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="user_dropdown_item user_dropdown_danger"
                  onClick={handleDeleteUser}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete User!"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container">{children}</main>
    </div>
  );
};
