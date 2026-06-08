import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "RTCE Prompt Generator API Documentation",
      version: "1.0.0",
      description: "Swagger API Documentation for the RTCE Prompt Generator monolithic backend. Includes Auth, Prompts, and Settings endpoints.",
    },
    servers: [
      {
        url: "http://localhost:5001",
        description: "Development Server",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
          description: "JWT session token stored in cookie.",
        },
      },
    },
  },
  // Parse JSDoc annotations from ts files in the routes directory
  apis: ["./server/routes/*.ts", "./server/server.ts"],
};

const swaggerSpec = swaggerJSDoc(options);

/**
 * Configures Swagger UI documentation route on the Express application.
 */
export function setupSwagger(app: Express) {
  // Serve OpenAPI specification JSON
  app.get("/api-spec.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  // Serve interactive Swagger dashboard
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
