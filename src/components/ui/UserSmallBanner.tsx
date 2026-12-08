
import ImageViewer from "./file/ImageViewer";

type UserBanner = {
  url: string;
  handle: string;
  username?: string;
  onClick?: () => void;
  scale?: number;
  fontSize?: number;
};

function UserSmallBanner({ url, handle, username, onClick, scale = 1 }: UserBanner) {
  return (
    <div
      className={`user-small-banner ${onClick ? "is-clickable" : ""}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(event) => {
        if (onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
      style={{ "--banner-scale": scale } as React.CSSProperties}
    >
      <ImageViewer url={url} shape="circle" size={40 * scale} />
      <div className="user-small-banner-text">
        <span className="user-small-banner-handle"><span>@</span>{handle}</span>
        {username && <span className="user-small-banner-name">{username}</span>}
      </div>
    </div>
  );
}

export default UserSmallBanner;
