import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { loadCache, saveCache } from "../../utils/cache";
import {
  friendlyAuthError,
  friendlyError,
  isNetworkError,
} from "../../utils/error";

const AuthContext = createContext(null);

const PROFILE_COLUMNS = "name, reminder_days, notifications_on";

function profileFromRow(row) {
  return {
    name: row.name,
    reminderDays: row.reminder_days,
    notificationsOn: row.notifications_on,
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true); // true until the saved session is checked

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  // 1. Restore the saved session, then listen for login / logout / token refresh
  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      // Only set state here. Do not call other supabase functions in this callback.
      setSession(newSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // 2. Load the profile (name and settings) whenever the user changes
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }

    let active = true;

    supabase
      .from("profiles")
      .select(PROFILE_COLUMNS)
      .eq("id", userId)
      .maybeSingle()
      .then(async ({ data, error }) => {
        if (!active) return;

        if (!error) {
          const loaded = data ? profileFromRow(data) : null;
          setProfile(loaded);
          if (loaded) saveCache("profile", userId, loaded); // copy for offline use
          return;
        }

        // No internet: use the copy saved on this phone (keeps the settings)
        if (isNetworkError(error)) {
          const cached = await loadCache("profile", userId);
          if (active && cached?.data) {
            setProfile(cached.data);
            return;
          }
        }

        if (__DEV__) console.log("PROFILE ERROR:", error.message);
        setProfile(null);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  async function signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(friendlyAuthError(error));
  }

  // Returns { needsEmailConfirmation }. It is true only when the project still
  // has "Confirm email" turned on (then there is no session until the link is used).
  async function signUp(name, email, password) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) throw new Error(friendlyAuthError(error));

    return { needsEmailConfirmation: !data.session };
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    // If the server could not be reached, still remove the session from this phone
    if (error) await supabase.auth.signOut({ scope: "local" });
  }

  // changes can contain: name, reminderDays, notificationsOn
  async function updateProfile(changes) {
    if (!userId) throw new Error("Please log in again.");

    const row = {};
    if (changes.name !== undefined) row.name = changes.name;
    if (changes.reminderDays !== undefined)
      row.reminder_days = changes.reminderDays;
    if (changes.notificationsOn !== undefined)
      row.notifications_on = changes.notificationsOn;
    if (Object.keys(row).length === 0) return;

    const { data, error } = await supabase
      .from("profiles")
      .update(row)
      .eq("id", userId)
      .select(PROFILE_COLUMNS)
      .single();

    if (error) throw new Error(friendlyError(error));

    const updated = profileFromRow(data);
    setProfile(updated);
    saveCache("profile", userId, updated);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// In a screen: const { user, profile, signIn, signOut } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}
