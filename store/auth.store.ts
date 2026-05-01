import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  hasCompletedOnboarding: boolean;
  isHydrated: boolean;
  loading: boolean;

  // NEW: Check onboarding status directly from database
  checkOnboardingStatus: () => Promise<boolean>;

  // Auth actions
  signUpWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithPhone: (phone: string, password: string) => Promise<{ error: Error | null }>;
  signInWithOtp: (phone: string) => Promise<{ error: Error | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  
  // Profile actions
  setOnboardingCompleted: () => Promise<void>;
  updateProfile: (updates: { first_name?: string; last_name?: string; bio?: string; avatar_url?: string }) => Promise<void>;
  saveProfile: (data: { first_name?: string; last_name?: string; mobile?: string }) => Promise<{ error: Error | null }>;
  savePet: (data: { name: string; type: string; age: string; gender: string; breed: string; tags: string; description: string; images: string[] }) => Promise<{ error: Error | null }>;
  
  // Session management
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  hasCompletedOnboarding: false,
  isHydrated: false,
  loading: false,

  // Email Sign Up
  signUpWithEmail: async (email, password) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: 'petmatch://',
        },
      });

      if (error) {
        set({ loading: false });
        return { error };
      }

      // Don't set user - they need to verify email first
      // Clear any existing session data
      set({ loading: false });
      return { error: null };
    } catch (error) {
      set({ loading: false });
      return { error: error as Error };
    }
  },

  // Email Sign In
  signInWithEmail: async (email, password) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        set({ loading: false });
        return { error };
      }

      if (data.user) {
        // CRITICAL: Always reset onboarding status to false, then verify
        // This ensures cached state doesn't bypass onboarding check
        set({ 
          user: data.user, 
          session: data.session,
          hasCompletedOnboarding: false, // Start fresh!
          loading: false 
        });

        // Now verify - this will set to true ONLY if both profile AND pet exist
        const isComplete = await get().checkOnboardingStatus();
        
        set({ hasCompletedOnboarding: isComplete });
        
        return { error: null };
      }

      set({ loading: false });
      return { error: null };
    } catch (error) {
      set({ loading: false });
      return { error: error as Error };
    }
  },

  // Phone Sign In (with password)
  signInWithPhone: async (phone, password) => {
    set({ loading: true });
    try {
      // Format phone for Supabase (E.164 format)
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone.replace(/\D/g, '')}`;
      
      const { data, error } = await supabase.auth.signInWithPassword({
        phone: formattedPhone,
        password,
      });

      if (error) {
        set({ loading: false });
        return { error };
      }

      if (data.user) {
        // Reset to false first, then verify with database
        set({ 
          user: data.user, 
          session: data.session,
          hasCompletedOnboarding: false, // Reset!
          loading: false 
        });

        const isComplete = await get().checkOnboardingStatus();
        set({ hasCompletedOnboarding: isComplete });
        return { error: null };
      }

      set({ loading: false });
      return { error: null };
    } catch (error) {
      set({ loading: false });
      return { error: error as Error };
    }
  },

  // Send OTP to phone
  signInWithOtp: async (phone) => {
    set({ loading: true });
    try {
      // Format phone for Supabase (E.164 format)
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone.replace(/\D/g, '')}`;
      
      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });

      set({ loading: false });
      return { error };
    } catch (error) {
      set({ loading: false });
      return { error: error as Error };
    }
  },

  // Verify OTP
  verifyOtp: async (phone, token) => {
    set({ loading: true });
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone.replace(/\D/g, '')}`;
      
      const { data, error } = await supabase.auth.verifyOtp({
        phone: formattedPhone,
        token,
        type: 'sms',
      });

      if (error) {
        set({ loading: false });
        return { error };
      }

      if (data.user) {
        // Reset then verify with database
        set({ 
          user: data.user, 
          session: data.session,
          hasCompletedOnboarding: false, // Reset!
          loading: false 
        });

        const isComplete = await get().checkOnboardingStatus();
        set({ hasCompletedOnboarding: isComplete });
        return { error: null };
      }

      set({ loading: false });
      return { error: null };
    } catch (error) {
      set({ loading: false });
      return { error: error as Error };
    }
  },

  // Sign Out
  signOut: async () => {
    set({ loading: true });
    try {
      await supabase.auth.signOut();
      await AsyncStorage.removeItem('onboarding_done');
      set({ 
        user: null, 
        session: null, 
        hasCompletedOnboarding: false, 
        isHydrated: true,
        loading: false 
      });
    } catch (error) {
      set({ loading: false });
      console.error('Sign out error:', error);
    }
  },

  // Mark onboarding as complete
  setOnboardingCompleted: async () => {
    const { user } = get();
    if (!user) return;

    await AsyncStorage.setItem('onboarding_done', 'true');
    set({ hasCompletedOnboarding: true });
  },

  // Update user profile
  updateProfile: async (updates) => {
    const { user } = get();
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) {
        console.error('Profile update error:', error);
      }
    } catch (error) {
      console.error('Profile update error:', error);
    }
  },

  // Save profile data during onboarding
  saveProfile: async (data) => {
    const { user } = get();
    if (!user) {
      return { error: new Error('No user logged in') };
    }

    try {
      // Map mobile to phone (database uses 'phone' not 'mobile')
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          first_name: data.first_name,
          last_name: data.last_name,
          phone: data.mobile,  // Database column is 'phone'
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'id',
        });

      if (error) {
        console.error('Profile save error:', error);
        return { error };
      }

      return { error: null };
    } catch (error) {
      console.error('Profile save error:', error);
      return { error: error as Error };
    }
  },

  // Save pet data during onboarding
  savePet: async (data) => {
    const { user } = get();
    if (!user) {
      return { error: new Error('No user logged in') };
    }

    try {
      // Convert comma-separated tags to PostgreSQL array format
      const tagsArray = data.tags && typeof data.tags === 'string'
        ? `{${data.tags.split(',').map((t: string) => t.trim()).filter((t: string) => t).join(',')}}`
        : '{}';

      // For images, in production you'd upload to Supabase Storage first
      // Here we'll just store the URLs as a JSON array
      const { error } = await supabase
        .from('pets')
        .insert({
          user_id: user.id,  // matches database schema
          name: data.name,
          type: data.type,
          age: parseInt(data.age) || 1,
          gender: data.gender,
          breed: data.breed,
          personality_tags: tagsArray,
          description: data.description,
          photos: data.images,  // matches database schema
        });

      if (error) {
        console.error('Pet save error:', error);
        return { error };
      }

      // Mark onboarding as complete after saving pet
      set({ hasCompletedOnboarding: true });

      return { error: null };
    } catch (error) {
      console.error('Pet save error:', error);
      return { error: error as Error };
    }
  },

// Hydrate session on app start
  hydrate: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        // Check onboarding status
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        const { data: pets } = await supabase
          .from('pets')
          .select('id')
          .eq('user_id', session.user.id)
          .limit(1);

        const onboardingDone = await AsyncStorage.getItem('onboarding_done');
        const hasPet = pets && pets.length > 0;
        
        set({
          user: session.user,
          session,
          hasCompletedOnboarding: !!onboardingDone || (!!profile && hasPet),
          isHydrated: true,
        });

        // Set up auth state listener
        supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            set({ user: session.user, session });
          } else {
            set({ user: null, session: null, hasCompletedOnboarding: false });
          }
        });
      } else {
        set({ isHydrated: true });
      }
    } catch (error) {
      console.error('Hydration error:', error);
      set({ isHydrated: true });
    }
  },

  // ALWAYS check from database - use this for critical redirects
  checkOnboardingStatus: async () => {
    const { user } = get();
    if (!user) return false;

    try {
      // Check profile exists
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single();

      // Check at least one pet exists
      const { data: pets } = await supabase
        .from('pets')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      // Onboarding is complete ONLY if both profile AND pet exist
      const isComplete = !!profile && !!pets && pets.length > 0;
      
      // Update state
      set({ hasCompletedOnboarding: isComplete });
      
      return isComplete;
    } catch (error) {
      console.error('Error checking onboarding:', error);
      return false;
    }
  },

  // Get the appropriate route based on onboarding status
  getOnboardingRoute: async () => {
    const { user } = get();
    if (!user) return '/welcome';

    try {
      // Check profile exists
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .single();

      // Check at least one pet exists
      const { data: pets } = await supabase
        .from('pets')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);

      // Determine which route based on what exists
      if (!profile) {
        // No profile - start from beginning
        return '/onboarding/name';
      } else if (!pets || pets.length === 0) {
        // Has profile but no pet - skip to pet setup
        return '/onboarding/pet-type';
      } else {
        // Has both profile and pet - onboarding complete
        return '/(tabs)/explore';
      }
    } catch (error) {
      console.error('Error getting onboarding route:', error);
      return '/welcome';
    }
  },
}));

// Export for use in other files
export const { 
  signUpWithEmail, 
  signInWithEmail, 
  signInWithPhone,
  signInWithOtp,
  verifyOtp,
  signOut, 
  setOnboardingCompleted,
  updateProfile,
  saveProfile,
  savePet,
  hydrate 
} = useAuthStore.getState();

export default useAuthStore;