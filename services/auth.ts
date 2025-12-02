import { supabase } from '../lib/supabase';
import * as Linking from 'expo-linking';

export async function signUpWithEmail(email, password, username) {
    // 1. Create the user in Supabase Auth
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                username: username, // store also in auth metadata
            }
        }
    });

    if (error) {
        throw new Error(error.message);
    }

    const user = data.user;

    // If user creation failed, return early
    if (!user) {
        return data;
    }

    const { error: profileError } = await supabase
        .from("profiles")
        .insert({
            id: user.id,
            username: username,
            email: email,
        });

    if (profileError) {
        console.log("Profile insert error:", profileError);
        throw new Error(profileError.message);
    }

    return data;
}

export async function signInWithGoogle(){
    // Create the redirect URL using Linking
    const redirectUrl = Linking.createURL('home');

    const {data, error} = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: redirectUrl,
            skipBrowserRedirect: false,
        }
    });

    if (error) {
        throw new Error(error.message);
    }

    return data;
}

export async function signInWithEmail(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

// Helper function to handle OAuth callbacks
export async function handleOAuthCallback(url: string) {
    // Extract the session from the URL hash/query params
    const { data, error } = await supabase.auth.exchangeCodeForSession(url);

    if (error) {
        throw new Error(error.message);
    }

    return data;
}
