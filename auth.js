import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import sql from "./app/lib/db";

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Credentials({
            credentials: {
                email: {
                    label: "Email",
                    type: "email",
                },
                password: {
                    label: "Password",
                    type: "password",
                },
            },

            async authorize(credentials) {
                console.log("AUTHORIZE CALLED");

                const email = credentials?.email;
                const password = credentials?.password;

                console.log("Email:", email);
                console.log("Password received:", !!password);

                if (!email || !password) {
                    console.log("Missing email or password");
                    return null;
                }

                const users = await sql`
                    SELECT id, name, email, password
                    FROM users
                    WHERE email = ${email}
                    LIMIT 1
                `;

                console.log("Users found:", users.length);

                const user = users[0];

                if (!user) {
                    console.log("USER NOT FOUND");
                    return null;
                }

                console.log("User found:", user.email);

                const passwordMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                console.log("Password match:", passwordMatch);

                if (!passwordMatch) {
                    console.log("PASSWORD DOES NOT MATCH");
                    return null;
                }

                console.log("LOGIN SUCCESS");

                return {
                    id: String(user.id),
                    name: user.name,
                    email: user.email,
                };
            },
        }),
    ],

    pages: {
        signIn: "/login",
    },

    session: {
        strategy: "jwt",
    },
});