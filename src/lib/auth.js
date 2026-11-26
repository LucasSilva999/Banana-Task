
import {
  signIn,
  signUp,
  signOut,
  getCurrentUser,
  fetchAuthSession,
  fetchUserAttributes,
  confirmSignUp,
  resendSignUpCode
} from 'aws-amplify/auth';

export const isAuthConfigured = () =>
  Boolean(
    import.meta.env.VITE_COGNITO_USER_POOL_ID &&
    import.meta.env.VITE_COGNITO_USER_POOL_CLIENT_ID
  );

export async function login(email, password) {
  return signIn({
    username: email,
    password
  });
}

export async function register(email, password) {
  return signUp({
    username: email,
    password,
    options: {
      userAttributes: { email }
    }
  });
}

export async function confirmRegistration(email, code) {
  return confirmSignUp({
    username: email,
    confirmationCode: code
  });
}

export async function resendCode(email) {
  return resendSignUpCode({
    username: email
  });
}

export async function logout() {
  return signOut();
}

export async function currentUser() {
  try {
    const user = await getCurrentUser();
    const attributes = await fetchUserAttributes();

    return {
      ...user,
      ...attributes,
      email: attributes.email || user.signInDetails?.loginId || '',
      displayName:
        attributes.name ||
        attributes.given_name ||
        attributes.email?.split('@')[0] ||
        user.username
    };
  } catch {
    return null;
  }
}

export async function idToken() {
  const session = await fetchAuthSession();
  return session.tokens?.idToken?.toString();
}
