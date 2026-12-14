import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Global cached MongoClient singleton — survives dev HMR / serverless warm
// invocations and prevents MongoTopologyClosedError. Never close per-request.
const mongoURI = process.env.MONGO_URI;
if (!mongoURI) {
  throw new Error("Unable to connect database");
}

type MongoCache = { client: MongoClient; promise: Promise<MongoClient> };
const globalForMongo = globalThis as typeof globalThis & {
  __pizzaHubMongoClient?: MongoCache;
};

if (!globalForMongo.__pizzaHubMongoClient) {
  const client = new MongoClient(mongoURI);
  globalForMongo.__pizzaHubMongoClient = { client, promise: client.connect() };
}
const { client, promise: clientPromise } = globalForMongo.__pizzaHubMongoClient;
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

// Observe the cached connection promise so a connect failure is not an
// unhandled rejection; real failures surface on the first adapter query.
void clientPromise.catch(() => undefined);
