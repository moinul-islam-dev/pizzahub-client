import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const mongoURI = process.env.MONGO_URI;

if (!mongoURI) {
  throw new Error("Unable to connect database");
}

const client = new MongoClient(mongoURI);
const db = client.db("study-circle"); // database name to be changed

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  //...other options
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    ...(githubClientId && githubClientSecret
      ? {
          github: {
            clientId: githubClientId,
            clientSecret: githubClientSecret,
            overrideUserInfoOnSignIn: true,
          },
        }
      : {}),

    ...(googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            overrideUserInfoOnSignIn: true,
            mapProfileToUser: (profile) => ({
              image: profile.picture, // Google-এর picture claim → user.image
            }),
          },
        }
      : {}),
  },

  plugins: [nextCookies()],
});
