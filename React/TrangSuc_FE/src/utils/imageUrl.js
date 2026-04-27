import axiosClient from "./axiosClient";

const apiOrigin = new URL(axiosClient.defaults.baseURL).origin;

export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return "";

  // full URL hoặc base64
  if (/^https?:\/\//i.test(imageUrl) || imageUrl.startsWith("data:")) {
    return imageUrl;
  }

  // normalize path
  const cleanPath = imageUrl.startsWith("/")
    ? imageUrl
    : `/${imageUrl}`;

  return `${apiOrigin}${cleanPath}`;
}