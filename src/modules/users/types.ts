export type SubscriptionType = "BASIC" | "PREMIUM";

export interface UserResponseModel {
  userHandle: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  subscriptionType: SubscriptionType;
  creationDate: string;
  description: string;
  followerCount: number;
  postCount: number;
}

export interface UserRequestModel {
  userHandle: string;
  userName: string;
  firstName: string;
  lastName: string;
  password: string;
  description: string;
  email: string;
  subscriptionType: SubscriptionType;
}
