const express = require("express");
const router = express.Router();
const pool = require("../db");

/**
 * @swagger
 * components:
 *   schemas:
 *     Post:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         board_id:
 *           type: string
 *           example: free
 *         title:
 *           type: string
 *           example: 학식 메뉴 오늘 뭐임?
 *         content:
 *           type: string
 *           example: 오늘 학식 맛있는 거 있나요
 *         is_anonymous:
 *           type: boolean
 *           example: true
 *         likes:
 *           type: integer
 *           example: 3
 *         comments:
 *           type: integer
 *           example: 7
 *         created_at:
 *           type: string
 *           format: date-time
 *           example: "2024-01-01T12:00:00.000Z"
 */

/**
 * @swagger
 * /api/boards/hot:
 *   get:
 *     summary: HOT 게시판 목록 조회
 *     description: 좋아요가 100개 이상인 게시글을 최신순으로 반환합니다.
 *     responses:
 *       200:
 *         description: 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 *       500:
 *         description: 서버 오류
 */
router.get("/hot", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, board_id, title, content, is_anonymous, likes, comments, created_at
       FROM posts
       WHERE likes >= 100
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
});

/**
 * @swagger
 * /api/boards/{boardId}:
 *   get:
 *     summary: 게시판 목록 조회
 *     description: 특정 게시판의 게시글을 최신순으로 반환합니다.
 *     parameters:
 *       - in: path
 *         name: boardId
 *         required: true
 *         schema:
 *           type: string
 *           enum: [free, secret, info]
 *         description: 게시판 ID
 *     responses:
 *       200:
 *         description: 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 *       404:
 *         description: 존재하지 않는 게시판
 *       500:
 *         description: 서버 오류
 */
router.get("/:boardId", async (req, res) => {
  const { boardId } = req.params;

  try {
    // 존재하는 게시판인지 먼저 확인
    const boardCheck = await pool.query(
      "SELECT id FROM boards WHERE board_id = $1",
      [boardId]
    );
    if (boardCheck.rows.length === 0) {
      return res.status(404).json({ error: "존재하지 않는 게시판입니다." });
    }

    const result = await pool.query(
      `SELECT id, board_id, title, content, is_anonymous, likes, comments, created_at
       FROM posts
       WHERE board_id = $1
       ORDER BY created_at DESC`,
      [boardId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
});

/**
 * @swagger
 * /api/boards/{boardId}/{postId}:
 *   get:
 *     summary: 게시글 상세 조회
 *     parameters:
 *       - in: path
 *         name: boardId
 *         required: true
 *         schema:
 *           type: string
 *           enum: [free, secret, info, hot]
 *         description: 게시판 ID
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: integer
 *         description: 게시글 ID
 *     responses:
 *       200:
 *         description: 성공
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       404:
 *         description: 존재하지 않는 게시글
 *       500:
 *         description: 서버 오류
 */
router.get("/:boardId/:postId", async (req, res) => {
  const { boardId, postId } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, board_id, title, content, is_anonymous, likes, comments, created_at
       FROM posts
       WHERE board_id = $1 AND id = $2`,
      [boardId, postId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "존재하지 않는 게시글입니다." });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
});

module.exports = router;
