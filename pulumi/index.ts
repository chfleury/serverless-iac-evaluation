import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";

const lambdaRole = new aws.iam.Role("lambdaRole", {
  assumeRolePolicy: aws.iam.assumeRolePolicyForPrincipal({
    Service: "lambda.amazonaws.com",
  }),
});

new aws.iam.RolePolicyAttachment("lambdaBasicExecution", {
  role: lambdaRole,
  policyArn: aws.iam.ManagedPolicy.AWSLambdaBasicExecutionRole,
});

// Requires building the shared handler first: cd ../shared && npm run build
const lambdaFn = new aws.lambda.Function("handler", {
  code: new pulumi.asset.FileArchive("../shared/dist"),
  runtime: aws.lambda.Runtime.NodeJS20dX,
  handler: "handler.handler",
  role: lambdaRole.arn,
});

const api = new aws.apigatewayv2.Api("httpApi", {
  protocolType: "HTTP",
  target: lambdaFn.arn,
});

new aws.lambda.Permission("apiGwPermission", {
  action: "lambda:InvokeFunction",
  function: lambdaFn.name,
  principal: "apigateway.amazonaws.com",
  sourceArn: pulumi.interpolate`${api.executionArn}/*/*`,
});

export const apiEndpoint = api.apiEndpoint;
