import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

const AUTH_SESSION_KEY = 'dpl_commissioner_session';

export function useAuth() {
  const [isCommissioner, setIsCommissioner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const session = sessionStorage.getItem(AUTH_SESSION_KEY);
    if (session === 'true') {
      setIsCommissioner(true);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (password: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.rpc('verify_commissioner_password', {
        input_password: password,
      });

      if (error) {
        console.error('Auth error:', error);
        return false;
      }

      if (data === true) {
        setIsCommissioner(true);
        sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
        return true;
      }

      return false;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setIsCommissioner(false);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  }, []);

  return {
    isCommissioner,
    isLoading: isLoading,
    login,
    logout,
  };
}
