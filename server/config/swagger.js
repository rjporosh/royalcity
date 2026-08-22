/**
 * Builds an OpenAPI 3.0 spec from the @openapi JSDoc comments in
 * server/routes/*.js using swagger-jsdoc. The same generated `specs`
 * object is served two ways in app.js:
 *   - swagger-ui-express at /api-docs (the classic Swagger UI)
 *   - @scalar/express-api-reference at /reference (a modern alternative
 *     reference UI, generated from the same spec)
 */
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "RoyalCity Notes API",
      version: "1.0.0",
      description:
        "In-memory Notes CRUD API. Documented here as part of the Backend Task's " +
        "API documentation requirement (Swagger + Scalar).",
    },
    servers: [
      {
        url: "/api/v1",
        description: "Same host, /api/v1 prefix (matches app.js route mounting)",
      },
    ],
    components: {
      schemas: {
        Note: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            title: { type: "string", example: "Grocery list" },
            content: { type: "string", example: "Milk, eggs, bread" },
          },
        },
        NoteInput: {
          type: "object",
          required: ["title", "content"],
          properties: {
            title: { type: "string", example: "Grocery list" },
            content: { type: "string", example: "Milk, eggs, bread" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Note not found" },
          },
        },
      },
    },
  },
  // Scan the route files for @openapi JSDoc blocks.
  apis: ["./server/routes/*.js"],
};

const specs = swaggerJsdoc(options);

module.exports = { specs };
