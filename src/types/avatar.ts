export interface Avatar {
  filename: string;
  uploadedAt: Date;
  url: string;
}

export const EmptyAvatar: Avatar = {
  filename: "",
  url: "",
  uploadedAt: new Date(),
};
