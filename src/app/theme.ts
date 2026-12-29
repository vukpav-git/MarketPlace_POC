import { cookies } from "next/headers";

const themeCookie = "relay-theme";

export async function getTheme() {
  const value = (await cookies()).get(themeCookie)?.value;
  return value === "dark" || value === "light" ? value : "system";
}

export async function selectTheme(form: FormData) {
  "use server";

  const theme = form.get("theme");
  if (theme !== "light" && theme !== "dark" && theme !== "system") return;
  const jar = await cookies();
  if (theme === "system") {
    jar.delete(themeCookie);
  } else {
    jar.set(themeCookie, theme, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });
  }
}
