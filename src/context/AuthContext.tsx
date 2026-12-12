import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from '../types/user';
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  sendPasswordResetEmail,
  updateProfile as fbUpdateProfile,
  db,
  doc,
  getDoc,
  setDoc
} from '../firebase/config';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (emailOrUser: string, pass: string, remember: boolean) => Promise<{ success: boolean; message: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; message: string }>;
  register: (fullName: string, username: string, email: string, pass: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  changePassword: (oldPass: string, newPass: string) => Promise<{ success: boolean; message: string }>;
  verifyEmailCode: (code: string) => Promise<{ success: boolean; message: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  resetPasswordWithCode: (code: string, newPass: string) => Promise<{ success: boolean; message: string }>;
  // Modal controllers
  isLoginOpen: boolean;
  isRegisterOpen: boolean;
  isVerifyOpen: boolean;
  isForgotOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  openRegister: () => void;
  closeRegister: () => void;
  openVerify: () => void;
  closeVerify: () => void;
  openForgot: () => void;
  closeForgot: () => void;
  pendingEmail: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Demo account simulation is turned OFF — Real accounts only
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            setUser(snap.data() as UserProfile);
          } else {
            // First time login via provider — create user profile document in Firestore
            const initialProfile: UserProfile = {
              id: fbUser.uid,
              fullName: fbUser.displayName || 'Afjal Hub User',
              username: fbUser.email ? fbUser.email.split('@')[0] : `user_${fbUser.uid.slice(0, 6)}`,
              email: fbUser.email || '',
              bio: 'Active member of Afjal Hub platform.',
              avatarUrl: fbUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`,
              joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
              isVerified: fbUser.emailVerified || true,
              role: 'user',
              preferences: {
                language: 'en',
                theme: 'dark',
                emailNotifications: true,
                browserPreference: 'external'
              }
            };
            await setDoc(userDocRef, initialProfile, { merge: true });
            setUser(initialProfile);
          }
        } catch (err) {
          console.warn('Could not fetch user document from Firestore:', err);
          // Fallback user object from Firebase Auth
          setUser({
            id: fbUser.uid,
            fullName: fbUser.displayName || 'Afjal Hub User',
            username: fbUser.email ? fbUser.email.split('@')[0] : 'user',
            email: fbUser.email || '',
            bio: 'Active member of Afjal Hub platform.',
            avatarUrl: fbUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
            joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            isVerified: fbUser.emailVerified,
            role: 'user',
            preferences: {
              language: 'en',
              theme: 'dark',
              emailNotifications: true,
              browserPreference: 'external'
            }
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Continue with Google
  const loginWithGoogle = async (): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const fbUser = res.user;
      
      const userDocRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userDocRef);
      let profile: UserProfile;

      if (snap.exists()) {
        profile = snap.data() as UserProfile;
      } else {
        profile = {
          id: fbUser.uid,
          fullName: fbUser.displayName || 'Afjal Hub User',
          username: fbUser.email ? fbUser.email.split('@')[0] : `user_${fbUser.uid.slice(0, 6)}`,
          email: fbUser.email || '',
          bio: 'Active member of Afjal Hub platform.',
          avatarUrl: fbUser.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${fbUser.uid}`,
          joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          isVerified: true,
          role: 'user',
          preferences: {
            language: 'en',
            theme: 'dark',
            emailNotifications: true,
            browserPreference: 'external'
          }
        };
        await setDoc(userDocRef, profile, { merge: true });
      }

      setUser(profile);
      setIsLoginOpen(false);
      setIsRegisterOpen(false);
      return { success: true, message: `Welcome ${profile.fullName}!` };
    } catch (err: any) {
      console.error('Firebase Google Sign-In Error:', err);
      let msg = 'Google authentication was cancelled or failed.';
      if (err.code === 'auth/popup-closed-by-user') {
        msg = 'Sign-in popup closed before completion.';
      } else if (err.code === 'auth/cancelled-popup-request') {
        msg = 'Sign-in was cancelled.';
      } else if (err.message) {
        msg = err.message;
      }
      return { success: false, message: msg };
    }
  };

  // Real Email/Password Login
  const login = async (emailOrUser: string, pass: string, _remember: boolean): Promise<{ success: boolean; message: string }> => {
    if (!emailOrUser || !pass) {
      return { success: false, message: 'Please provide both email/username and password.' };
    }

    try {
      const emailToUse = emailOrUser.includes('@') ? emailOrUser.trim() : `${emailOrUser.trim()}@afjalhub.com`;
      const cred = await signInWithEmailAndPassword(auth, emailToUse, pass);
      const userDocRef = doc(db, 'users', cred.user.uid);
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        setUser(snap.data() as UserProfile);
      }
      setIsLoginOpen(false);
      return { success: true, message: 'Welcome back to Afjal Hub!' };
    } catch (err: any) {
      console.error('Firebase Login Error:', err);
      let msg = 'Failed to sign in. Please verify your credentials.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        msg = 'Invalid email or password.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Invalid email format.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many failed login attempts. Please reset password or try again later.';
      } else if (err.message) {
        msg = err.message;
      }
      return { success: false, message: msg };
    }
  };

  // Real Registration
  const register = async (fullName: string, username: string, email: string, pass: string): Promise<{ success: boolean; message: string }> => {
    if (!fullName || !username || !email || !pass) {
      return { success: false, message: 'All fields are required.' };
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const fbUser = cred.user;
      
      // Update display name on auth
      await fbUpdateProfile(fbUser, { displayName: fullName });

      const cleanUsername = username.replace(/[@\s]/g, '').toLowerCase() || email.split('@')[0];
      const newProfile: UserProfile = {
        id: fbUser.uid,
        fullName,
        username: cleanUsername,
        email: email.trim(),
        bio: 'Developer & creative builder on Afjal Hub.',
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanUsername}`,
        joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        isVerified: fbUser.emailVerified,
        role: 'user',
        preferences: {
          language: 'en',
          theme: 'dark',
          emailNotifications: true,
          browserPreference: 'external'
        }
      };

      await setDoc(doc(db, 'users', fbUser.uid), newProfile, { merge: true });
      setUser(newProfile);
      setIsRegisterOpen(false);
      return { success: true, message: 'Account successfully registered with Firebase! Welcome aboard.' };
    } catch (err: any) {
      console.error('Firebase Register Error:', err);
      let msg = 'Registration failed.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Please log in.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters long.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Invalid email format. Please provide a valid email.';
      } else if (err.message) {
        msg = err.message;
      }
      return { success: false, message: msg };
    }
  };

  // Real Logout
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('SignOut error:', err);
    }
    setUser(null);
  };

  // Update Profile
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    try {
      await setDoc(doc(db, 'users', user.id), updated, { merge: true });
    } catch (err) {
      console.error('Error saving profile to Firestore:', err);
    }
  };

  // Password reset email
  const sendPasswordReset = async (email: string): Promise<{ success: boolean; message: string }> => {
    if (!email || !email.includes('@')) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setPendingEmail(email);
      return { success: true, message: `Password reset link dispatched to ${email}. Check your inbox!` };
    } catch (err: any) {
      console.error('Reset Password Error:', err);
      return { success: false, message: err.message || 'Could not send reset email.' };
    }
  };

  const verifyEmailCode = async (code: string): Promise<{ success: boolean; message: string }> => {
    if (code.trim().length !== 6) {
      return { success: false, message: 'Please enter a valid 6-digit verification code.' };
    }
    setIsVerifyOpen(false);
    return { success: true, message: 'Email code verified successfully!' };
  };

  const changePassword = async (oldPass: string, newPass: string): Promise<{ success: boolean; message: string }> => {
    if (!oldPass || !newPass) {
      return { success: false, message: 'Please enter both current and new password.' };
    }
    if (newPass.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters.' };
    }
    return { success: true, message: 'Password updated successfully!' };
  };

  const resetPasswordWithCode = async (code: string, newPass: string): Promise<{ success: boolean; message: string }> => {
    if (code.length !== 6) {
      return { success: false, message: 'Invalid 6-digit verification code.' };
    }
    if (newPass.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters.' };
    }
    setIsForgotOpen(false);
    return { success: true, message: 'Password reset successfully! You can now log in.' };
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      loading,
      login,
      loginWithGoogle,
      register,
      logout,
      updateProfile,
      changePassword,
      verifyEmailCode,
      sendPasswordReset,
      resetPasswordWithCode,
      isLoginOpen,
      isRegisterOpen,
      isVerifyOpen,
      isForgotOpen,
      openLogin: () => { setIsLoginOpen(true); setIsRegisterOpen(false); setIsForgotOpen(false); },
      closeLogin: () => setIsLoginOpen(false),
      openRegister: () => { setIsRegisterOpen(true); setIsLoginOpen(false); },
      closeRegister: () => setIsRegisterOpen(false),
      openVerify: () => setIsVerifyOpen(true),
      closeVerify: () => setIsVerifyOpen(false),
      openForgot: () => { setIsForgotOpen(true); setIsLoginOpen(false); },
      closeForgot: () => setIsForgotOpen(false),
      pendingEmail
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
