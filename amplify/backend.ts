import { defineBackend } from "@aws-amplify/backend";
import { Function as LambdaFunction, FunctionUrlAuthType, HttpMethod } from "aws-cdk-lib/aws-lambda";
import { wx } from "./functions/wx/resource";

const backend = defineBackend({ wx });

const fnUrl = (backend.wx.resources.lambda as LambdaFunction).addFunctionUrl({
  authType: FunctionUrlAuthType.NONE,
  cors: {
    allowedOrigins: ["*"], // tighten to your amplifyapp.com domain later
    allowedMethods: [HttpMethod.POST],
    allowedHeaders: ["content-type"],
  },
});

backend.addOutput({ custom: { wxFunctionUrl: fnUrl.url } });