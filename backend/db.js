const { Pool } = require("pg");
require("dotenv").config();

// Pool: DB 연결을 여러 개 미리 만들어두고 재사용하는 방식
// 매 요청마다 새로 연결하면 느리기 때문에 Pool을 사용합니다.
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

module.exports = pool;
