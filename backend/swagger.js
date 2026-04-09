const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "에브리타임 클론 API",
      version: "1.0.0",
      description: "게시판 조회 API 문서",
    },
    servers: [{ url: "http://localhost:3000" }],
  },
  // JSDoc 주석이 있는 파일 경로
  apis: ["./routes/*.js"],
};

module.exports = swaggerJsdoc(options);
