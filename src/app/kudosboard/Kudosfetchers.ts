import { URL } from "@/lib/constants";

export async function getKudoDataServer(cookieHeader: HeadersInit) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getkudos`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{ KudoBoard_Name: "" }],
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getKudoData() {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getkudos`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      SqlData: [{ KudoBoard_Name: "" }],
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getBadgesDataServer(cookieHeader: HeadersInit) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getallbadges`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{}],
    }),
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getBadgesData() {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getallbadges`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      SqlData: [{}],
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getKudoLikesDataServer(cookieHeader: HeadersInit) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getkudoslike`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{ KudoBoard_Like_By: "%" }],
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}
export async function getKudoLikesData() {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getkudoslike`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      SqlData: [{ KudoBoard_Like_By: "%" }],
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getKudoTokenDataServer(
  cookieHeader: HeadersInit,
  useremail: string
) {
  const res = await fetch(
    `${URL}/api/snowflake/ideaboard?type=getkudostokens`,
    {
      method: "POST",
      headers: cookieHeader,
      body: JSON.stringify({
        SqlData: [
          {
            User_Name: useremail,
            Item_Name: "KUDOS_TOKEN",
          },
        ],
      }),
    }
  );
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data[0] || {};
}

export async function getKudoTokenData(useremail: string) {
  const res = await fetch(
    `${URL}/api/snowflake/ideaboard?type=getkudostokens`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        SqlData: [
          {
            User_Name: useremail,
            Item_Name: "KUDOS_TOKEN",
          },
        ],
      }),
    }
  );
  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data[0] || {};
}

export async function getAllUsersDataServer(cookieHeader: HeadersInit) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getuser`, {
    method: "POST",
    headers: cookieHeader,
    body: JSON.stringify({
      SqlData: [{ User_Name: "" }],
    }),
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getAllUsersData() {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getuser`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      SqlData: [{ User_Name: "" }],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch idea data");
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
    throw new Error("Failed to fetch user data");
  }
  const json = await res.json();
  return json.data || [];
}

export async function getUserData(useremail: string) {
  const res = await fetch(`${URL}/api/snowflake/ideaboard?type=getuser`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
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
