/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "serverless-iac-evaluation",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
    };
  },
  async run() {
    const api = new sst.aws.ApiGatewayV2("Api", {
      routes: {
        "GET /": "./src/handler.handler",
        "GET /{proxy+}": "./src/handler.handler",
        "POST /{proxy+}": "./src/handler.handler",
      },
    });

    return {
      url: api.url,
    };
  },
});
