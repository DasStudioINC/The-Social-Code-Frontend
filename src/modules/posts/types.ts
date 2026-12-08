
export interface PostRequestModel {
    userHandle: string;
    postName: string;
    description: string;
    viewCount: number;
    likeCount: number;
}

export interface PostResponseModel {
    userHandle: string;
    postName: string;
    searchTitle: string;
    description: string;
    viewCount: number;
    likeCount: number;
    postDate: Date;
}