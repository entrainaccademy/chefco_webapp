import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerJsdoc from "swagger-jsdoc";

const dirname = path.dirname(fileURLToPath(import.meta.url));

function toGlobPath(...segments: string[]) {
  return path.join(...segments).split(path.sep).join("/");
}

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Chefco User API",
      version: "1.0.0",
      description: "Customer-facing storefront API: browsing the catalog, account management, and placing orders.",
    },
    servers: [{ url: "/api", description: "API base path" }],
    tags: [
      { name: "User Auth", description: "Customer account registration, login, and profile" },
      { name: "User Addresses", description: "Managing the logged-in customer's saved delivery addresses" },
      { name: "User Catalog", description: "Browsing categories, products, and store settings" },
      { name: "User Orders", description: "Placing and viewing the logged-in customer's orders" },
      { name: "User Help", description: "FAQs and submitting support requests" },
    ],
    components: {
      securitySchemes: {
        customerCookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "chefco_customer_token",
          description: "Set automatically as an httpOnly cookie after /user/auth/login or /user/auth/register.",
        },
      },
    },
  },
  apis: [toGlobPath(dirname, "../routes/user/*.ts"), toGlobPath(dirname, "../routes/user/*.js")],
};

export const swaggerSpec = swaggerJsdoc(options);
