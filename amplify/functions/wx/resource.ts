import { defineFunction, secret } from "@aws-amplify/backend";

export const wx = defineFunction({
  name: "wx",
  entry: "./handler.ts",
  timeoutSeconds: 15,
  environment: {
    OPEN_WX_API_KEY: secret("OPEN_WX_API_KEY"),
    AV_WX_API_KEY: secret("AV_WX_API_KEY"),
  },
});