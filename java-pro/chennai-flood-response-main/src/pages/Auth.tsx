// from auth0-react docs: https://auth0.com/docs/quickstart/spa/react
import { useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";

export const useAuth = () => {
  const {
    loginWithRedirect,
    logout,
    user,
    isAuthenticated,
    isLoading,
    getAccessTokenSilently,
  } = useAuth0();

  const signIn = async (email?: string) => {
    try {
      await loginWithRedirect({
        authorizationParams: email ? { login_hint: email } : undefined,
      });
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const signUp = async (email?: string) => {
    try {
      await loginWithRedirect({
        authorizationParams: {
          ...(email ? { login_hint: email } : {}),
          screen_hint: "signup",
        },
      });
      return { error: null };
    } catch (err: any) {
      return { error: err.message };
    }
  };

  const signOut = () => {
    logout({
      logoutParams: { returnTo: window.location.origin },
    });
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    signIn,
    signUp,
    signOut,
    getAccessTokenSilently,
  };
};

export default function Auth() {
  const { signIn, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      signIn(); 
    }
  }, [isLoading]);

  return <div>Redirecting to sign in...</div>;
}
