import {
  useState,
  useEffect,
  createContext,
  useContext,
} from 'react';

import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    // ================= INITIAL SESSION =================
    const getInitialSession = async () => {
      console.log("GETTING INITIAL SESSION");

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      console.log("INITIAL SESSION:", session);
      console.log("INITIAL SESSION ERROR:", error);

      setSession(session);

      if (session?.user) {
        fetchProfile(session.user.id, session.user);
      } else {
        setLoading(false);
      }
    };

    getInitialSession();

    // ================= AUTH LISTENER =================
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      async (_event, session) => {

        console.log("AUTH EVENT:", _event);
        console.log("AUTH SESSION:", session);

        setSession(session);

        if (session?.user) {
          setLoading(true);

          await fetchProfile(
            session.user.id,
            session.user
          );
        } else {
          console.log("NO SESSION USER");

          setUser(null);
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };

  }, []);

  // ================= FETCH PROFILE =================
  const fetchProfile = async (
    id,
    sessionUser
  ) => {

    console.log("USING AUTH USER ONLY");

    const fallbackUser = {
      id,

      role:
        sessionUser?.user_metadata?.role ||
        'student',

      display_name:
        sessionUser?.user_metadata
          ?.display_name ||
        sessionUser?.email ||
        'User',

      email: sessionUser?.email,
    };

    console.log(
      "SETTING USER:",
      fallbackUser
    );

    setUser(fallbackUser);

    setLoading(false);
  };

  // ================= SIGN OUT =================
  const signOut = async () => {
    console.log("SIGNING OUT");

    await supabase.auth.signOut();

    setUser(null);
    setSession(null);
  };

  // ================= CONTEXT VALUE =================
  const value = {
    session,
    user,
    loading,
    signOut,

    isMentor:
      user?.role === 'mentor',

    isStudent:
      user?.role === 'student',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// ================= HOOK =================
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
};