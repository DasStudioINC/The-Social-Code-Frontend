export type InteractionType = "COMMENT" | "FOLLOW" | "LIKE";

export interface InteractionResponseModel {
  type: InteractionType;
  content: string;
  interactedUserhandle: string;
  posterUserhandle: string;
  cmid: number;
}
