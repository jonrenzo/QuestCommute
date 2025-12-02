import 'react-native-url-polyfill/auto';
import 'expo-random';

import { createClient } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

const supabaseUrl = "https://ttaoxrqbyshsrsbmofel.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0YW94cnFieXNoc3JzYm1vZmVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNDAxNzQsImV4cCI6MjA3OTcxNjE3NH0.-Hpti0T2uXvghumwFyhrK9KrKnVWcjku564msLdqEQY";

WebBrowser.maybeCompleteAuthSession();

const customFetch = async (url, options) => {
    if (url.includes('/auth/v1/authorize')) {
        // Use the redirect URL from the auth options
        const redirectUrl = options?.headers?.['Authorization']
            ? Linking.createURL('home')
            : 'questcommute://home';

        const result = await WebBrowser.openAuthSessionAsync(url, redirectUrl);

        if (result.type === 'success' && result.url) {
            return new Response(null, { headers: { 'Location': result.url } });
        }

        if (result.type === 'cancel' || result.type === 'dismiss') {
            throw new Error('OAuth flow cancelled or dismissed by the user.');
        }

        throw new Error('OAuth flow failed');
    }

    return fetch(url, options);
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
    global: {
        fetch: customFetch
    }
});
