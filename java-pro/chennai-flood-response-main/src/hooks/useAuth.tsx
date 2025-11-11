import { useAuth0 } from "@auth0/auth0-react";

export const useAuth = () => {
  const {
    loginWithRedirect,
    logout,
    user,
    isAuthenticated,
    isLoading,
    getAccessTokenSilently
  } = useAuth0();

  const signIn = async (email: string) => {
    try {
      await loginWithRedirect({
        authorizationParams: {
          login_hint: email, 
        }
      });
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const signUp = async (email: string) => {
    try {
      await loginWithRedirect({
        authorizationParams: {
          login_hint: email,
          screen_hint: "signup" 
        }
      });
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const signOut = () => {
    logout({
      logoutParams: { returnTo: window.location.origin }
    });
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    signIn,
    signUp,
    signOut,
    getAccessTokenSilently
  };
};
