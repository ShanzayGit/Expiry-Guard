// Turns technical errors into short, safe messages for the user.
// The real error is printed only while developing (never in a release build).

export function isNetworkError(error) {
  const text = [
    error?.name,
    error?.message,
    error?.cause?.name,
    error?.cause?.message,
  ]
    .filter(Boolean)
    .join(" ");

  return /network request failed|failed to fetch|fetch failed|load failed|networkerror|network error|offline|econn|enotfound|etimedout|authretryablefetcherror/i.test(
    text,
  );
}

// Errors from supabase.auth (login, signup...)
export function friendlyAuthError(error) {
  if (__DEV__)
    console.log("AUTH ERROR:", error?.code, error?.status, error?.message);

  switch (error?.code) {
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "email_not_confirmed":
      return "Please confirm your email first, then log in.";
    case "user_already_exists":
    case "email_exists":
      // Do not confirm that an email is registered
      return "Could not create the account. If you already have one, try logging in.";
    case "weak_password":
      return "Choose a stronger password: at least 8 characters with letters and numbers.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "signup_disabled":
      return "Sign up is currently turned off.";
  }

  if (error?.status === 429)
    return "Too many attempts. Please wait a few minutes and try again.";
  if (isNetworkError(error)) return "No internet connection. Please try again.";

  return "Something went wrong. Please try again.";
}

// Errors from database calls (supabase.from(...) and supabase.rpc(...))
export function friendlyError(error) {
  if (__DEV__) console.log("DB ERROR:", error?.code, error?.message);

  const code = String(error?.code || "");

  if (code === "42501") return "You are not allowed to do that.";
  if (code === "P0002") return "There are no doses left to take.";
  if (code === "23505") return "That was already saved.";
  if (["23514", "23502", "22007", "22P02", "22001", "22023"].includes(code)) {
    return "Some of the values are not valid.";
  }
  if (code.startsWith("PGRST30") || /jwt/i.test(error?.message || "")) {
    return "Your session expired. Please log in again.";
  }
  if (isNetworkError(error)) return "No internet connection. Please try again.";

  return "Something went wrong. Please try again.";
}
