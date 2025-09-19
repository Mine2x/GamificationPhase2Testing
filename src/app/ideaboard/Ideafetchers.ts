import { URL } from "@/lib/constants";

export async function getIdeaDataServer(cookieHeader: HeadersInit) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getallidea`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{ IdeaBoard_Name: "%" }],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getIdeaData() {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getallidea`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      SqlData: [{ IdeaBoard_Name: "%" }],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getIdeaCategoryDataServer(cookieHeader: HeadersInit) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getideacat`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{ Category_Name: "%" }],
    }),
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea category data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getIdeaCategoryData() {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getideacat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      SqlData: [{ Category_Name: "%" }],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea category data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getIdeaLikeDataServer(cookieHeader: HeadersInit) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getidealike`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{ IdeaBoard_Like_By: "%" }],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea category data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getIdeaLikeData() {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getidealike`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      SqlData: [{ IdeaBoard_Like_By: "%" }],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea category data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getUserDataServer(
  cookieHeader: HeadersInit,
  useremail: string
) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getuser`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{ User_Name: useremail }],
    }),
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea category data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getUserData(useremail: string) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getuser`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      SqlData: [{ User_Name: useremail }],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea category data");
  }
  const json = await res.json();
  return json.data || [];
}
