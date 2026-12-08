import { defineConfig } from "orval";

export default defineConfig({
  notifyai: {
    input: {
      target: "http://localhost:4000/api-docs.json",
    },
    output: {
      mode: "tags-split",
      target: "./src/api/generated/endpoints",
      schemas: "./src/api/generated/models",
      client: "axios",
      clean: true,
      override: {
        mutator: {
          path: "./src/services/axiosInstance.js",
          name: "customInstance",
        },
      },
    },
  },
});
