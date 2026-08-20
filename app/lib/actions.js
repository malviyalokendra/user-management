"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import sql from "../lib/db";
import { signIn } from "@/auth";
import { signOut } from "@/auth";


const userSchema = z.object({
    username: z
        .string()
        .min(1, "Username is required"),

    email: z
        .string()
        .email("Invalid email address"),

    password: z
        .string()
        .min(6, "Password must be at least 6 characters long"),
    
    confirmPassword: z
        .string()
        .min(6, "Confirm Password must be at least 6 characters long"),
}).refine((data) => data.password === data.confirmPassword, {
            error: "Passwords do not match",
            path: ["confirmPassword"],
    });

export async function createUser(prevState, formData) {

    const validatedFields = userSchema.safeParse({
        username: formData.get("username"),
        email: formData.get("email"),
        password: formData.get("password"),
        confirmPassword: formData.get("confirm-password"),
    });

    // Validation failed
    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    // Validation successful
    const { username, email, password } = validatedFields.data;
    try {

        const existingUser = await sql`
            SELECT * FROM users WHERE email = ${email}
        `;
        
        if (existingUser.length > 0) {
            return {
                errors: {
                    email: ["Email is already in use."],
                },
            };
        }
        
        const hashedPassword = await bcrypt.hash(password, 10);

        const response = await sql`
            INSERT INTO users (name, email, password, created_at, updated_at)
            VALUES (${username}, ${email}, ${hashedPassword}, NOW(), NOW())
            RETURNING id
        `;

        // return {
        //     success: true,
        //     message: "User created successfully!",
        // };

        

    } catch (error) {
        console.error("Error creating user:", error);
        return {
            errors: {
                general: ["An error occurred while creating the user."],
            },
        };
    } 

    revalidatePath("/login");
    redirect("/login");

}

//Login form schema
const loginFormSchema = z.object({
    
    email: z
        .string()
        .email("Invalid email address"),
        
    password: z
        .string()
        .min(1, "Password is required"),
    
});

export async function loginUser(prevState, formData) {
    const validatedFields = loginFormSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
    });

    // Validation failed
    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { email, password } = validatedFields.data;

    try {
        await signIn("credentials", {
            email,
            password,
            redirectTo: "/dashboard",
        });
    } catch (error) {

        console.error("Login error:", error);

        // Auth.js authentication error
        if (error?.type === "CredentialsSignin") {
            return {
                errors: {
                    general: ["Invalid email or password."],
                },
            };
        }

        // Let Next.js/Auth.js redirect continue normally
        throw error;
    }
}

export async function logoutUser() {
    await signOut({
        redirectTo: "/login",
    });
}