import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Global cached MongoClient singleton — survives dev HMR / serverless warm
// invocations. NEVER connect eagerly at module load or cache a connect()
// promise: on Vercel the instance freezes/thaws and a promise created during
// one invocation (or a rejected connect) poisons every later operation with
// "Topology is closed". Instead: create ONE client, let the driver connect
// lazily on first operation, and never call client.close().
const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  throw new Error("Unable to connect database");
}

const globalForMongo = globalThis as typeof globalThis & {
  __pizzaHubMongoClient?: MongoClient;
};

if (!globalForMongo.__pizzaHubMongoClient) {
  globalForMongo.__pizzaHubMongoClient = new MongoClient(mongoURI, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    maxPoolSize: 10,
    minPoolSize: 0,
  });
}
const client = globalForMongo.__pizzaHubMongoClient;
const db = client.db(process.env.DB_NAME || "pizzahub");

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

const ALLOWED_ROLES = ["user", "vendor"] as const;

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  // Correct origin in production comes from BETTER_AUTH_URL (frontend domain).
  trustedOrigins: [process.env.BETTER_AUTH_URL, "http://localhost:3000"].filter(
    (v): v is string => Boolean(v),
  ),

  session: {
    // Cache the session in a signed cookie so proxy/page getSession() checks
    // don't hit MongoDB on every navigation/prefetch (the main prod latency
    // source). Short maxAge bounds role/premium staleness; refreshSession()
    // forces a DB-fresh read after login/signup/Stripe mutations, and Express
    // always re-reads role/premium fresh from MongoDB for API authorization.
    cookieCache: {
      enabled: true,
      maxAge: 60,
    },
  },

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
              image: profile.picture, // Google `picture` claim -> user.image
            }),
          },
        }
      : {}),
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      premium: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false, // never writable from client inputs
      },
      stripeSessionId: {
        type: "string",
        required: false,
        input: false,
      },
      premiumPaidAt: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never allow admin (or any unexpected role) at registration;
          // premium is only ever granted by verified Stripe payment (Express).
          const role = ALLOWED_ROLES.includes(
            user.role as (typeof ALLOWED_ROLES)[number],
          )
            ? user.role
            : "user";
          return { data: { ...user, role, premium: false } };
        },
      },
    },
  },

  // jwt() exposes /api/auth/token + /api/auth/jwks (keys in shared Mongo `jwks`
  // collection) so Express can verify Bearer JWTs with jose. nextCookies() must stay last.
  plugins: [jwt(), nextCookies()],
});
