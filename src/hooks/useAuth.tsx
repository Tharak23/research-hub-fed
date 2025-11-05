import { useUser, useClerk } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'researcher' | 'student';
  institution?: string;
  department?: string;
  imageUrl?: string;
}

/**
 * Custom hook for authentication using Clerk
 * Provides user data, authentication status, and auth methods
 */
export const useAuth = () => {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const { signOut, openSignIn } = useClerk();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  // Function to sync user data from Clerk and localStorage
  const syncUserData = useCallback(() => {
    if (!isLoaded || !isSignedIn || !clerkUser) return;

    // Check if user has completed onboarding
    const onboardingComplete = clerkUser.unsafeMetadata?.onboardingComplete;
    const storedProfile = localStorage.getItem('userProfile');
    const storedUser = localStorage.getItem('user');
    
    let profileFromStorage = null;
    let userFromStorage = null;
    
    if (storedProfile) {
      try {
        profileFromStorage = JSON.parse(storedProfile);
      } catch (e) {
        console.error('Error parsing stored profile:', e);
      }
    }
    
    if (storedUser) {
      try {
        userFromStorage = JSON.parse(storedUser);
      } catch (e) {
        console.error('Error parsing stored user:', e);
      }
    }
    
    // Get role from metadata or localStorage
    let role = clerkUser.unsafeMetadata?.role as string;
    if (!role && profileFromStorage) {
      role = profileFromStorage.role;
    }
    if (!role && userFromStorage) {
      role = userFromStorage.role;
    }
    
    // If no role set and not on role-selection page, redirect there
    if (!onboardingComplete && !role && !storedProfile && window.location.pathname !== '/role-selection') {
      navigate('/role-selection');
      return;
    }

    // Get full profile data from metadata or localStorage
    let institution = clerkUser.unsafeMetadata?.institution as string;
    let department = clerkUser.unsafeMetadata?.department as string;
    let firstName = clerkUser.firstName;
    let lastName = clerkUser.lastName;
    
    // Fallback to localStorage if not in metadata
    if (profileFromStorage) {
      role = role || profileFromStorage.role;
      institution = institution || profileFromStorage.institution;
      department = department || profileFromStorage.department;
      firstName = firstName || profileFromStorage.firstName;
      lastName = lastName || profileFromStorage.lastName;
    }
    
    if (userFromStorage) {
      role = role || userFromStorage.role;
      institution = institution || userFromStorage.institution;
      department = department || userFromStorage.department;
      firstName = firstName || userFromStorage.firstName;
      lastName = lastName || userFromStorage.lastName;
    }

    // Map Clerk user to our User interface
    const mappedUser: User = {
      id: clerkUser.id,
      email: clerkUser.emailAddresses[0]?.emailAddress || '',
      firstName: firstName || '',
      lastName: lastName || '',
      role: (role as 'admin' | 'researcher' | 'student') || 'student',
      institution: institution || '',
      department: department || '',
      imageUrl: clerkUser.imageUrl,
    };

    setUser(mappedUser);

    // Store user data in localStorage for persistence
    localStorage.setItem('user', JSON.stringify(mappedUser));

    // Store session token for API calls
    clerkUser.getSessions().then((sessions) => {
      if (sessions && sessions.length > 0) {
        const token = sessions[0]?.getToken();
        token?.then((t) => {
          if (t) localStorage.setItem('__clerk_session', t);
        });
      }
    });
  }, [clerkUser, isLoaded, isSignedIn, navigate]);

  // Sync user data when clerk user changes
  useEffect(() => {
    if (isLoaded && isSignedIn && clerkUser) {
      syncUserData();
    } else if (isLoaded && !isSignedIn) {
      setUser(null);
      localStorage.removeItem('user');
      localStorage.removeItem('__clerk_session');
    }
  }, [clerkUser, isLoaded, isSignedIn, syncUserData]);

  // Listen for storage changes (when profile is updated)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'userProfile' || e.key === 'user') {
        // Re-sync user data when profile/user is updated
        syncUserData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events from same window
    const handleCustomUpdate = () => {
      syncUserData();
    };
    
    window.addEventListener('userProfileUpdated', handleCustomUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userProfileUpdated', handleCustomUpdate);
    };
  }, [syncUserData]);

  const login = () => {
    openSignIn();
  };

  const logout = async () => {
    await signOut();
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('__clerk_session');
    navigate('/');
  };

  const redirectToDashboard = () => {
    if (!user) return;
    
    // Redirect based on role
    switch (user.role) {
      case 'admin':
        navigate('/admin/dashboard');
        break;
      case 'researcher':
        navigate('/dashboard');
        break;
      case 'student':
        navigate('/student/dashboard');
        break;
      default:
        navigate('/dashboard');
    }
  };

  return {
    user,
    login,
    logout,
    isAuthenticated: isSignedIn || false,
    isLoading: !isLoaded,
    redirectToDashboard,
  };
};