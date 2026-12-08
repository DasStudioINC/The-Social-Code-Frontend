
import { Routes, Route } from "react-router-dom";

import UserProfilePage from "../modules/users/pages/UserProfilePage";
import EditUserPage from "../modules/users/pages/EditUserPage";
import PostViewerPage from "../modules/posts/pages/PostViewerPage";
import EditPostPage from "../modules/posts/pages/EditPostPage";
import HomePage from "../modules/home/pages/HomePage";
import UploaderPage from "../modules/uploader/pages/UploadPage";

export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/home" element={<HomePage />} />

    <Route path="/user_profile/:userHandle" element={<UserProfilePage />} />
    <Route path="/user_profile/:userHandle/edit" element={<EditUserPage />} />

    <Route path="/uploader/uh/:userHandle" element={<UploaderPage />} />

    <Route path="/post" element={<PostViewerPage />} />
    <Route path="/post/edit/:searchTitle" element={<EditPostPage />} />

    <Route path="*" element={<p>Page not found</p>} />
  </Routes>
);
