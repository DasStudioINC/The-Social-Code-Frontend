
type userInfo = {
  message: string;
  value: number;
  bgc?: string;
  bcc?: string;
};

function UserInfoBanner({ message, value }: userInfo) {
  return (
    <div className="user-info-banner">
      <span>{message}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default UserInfoBanner;
