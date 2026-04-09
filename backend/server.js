const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();

const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const boardsRouter = require("./routes/boards");

app.use(cors());
app.use(express.json());

// Swagger UI: http://localhost:3000/api-docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// /api/boards 로 시작하는 요청은 boardsRouter로 넘깁니다.
app.use("/api/boards", boardsRouter);

// API 목록 확인용 엔드포인트
app.get("/api", (_req, res) => {
  res.json({
    endpoints: [
      { method: "GET", path: "/api/boards/hot",              description: "HOT 게시판 목록 (likes >= 100)" },
      { method: "GET", path: "/api/boards/:boardId",         description: "게시판 목록 (free | secret | info)" },
      { method: "GET", path: "/api/boards/:boardId/:postId", description: "게시글 상세 조회" },
    ],
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
});
