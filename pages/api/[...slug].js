import { app, initBackend } from "../../server/index";

export const config = {
  api: {
    bodyParser: false,
    externalResolver: true,
  },
};

export default async function handler(req, res) {
  try {
    await initBackend();
    return app(req, res);
  } catch (err) {
    console.error("[Vercel API Handler Error]", err);
    res.status(500).json({
      success: false,
      code: "DB_CONNECTION_ERROR",
      message: "Backend database connection failed. Verify MONGODB_URI and Atlas Network Access.",
    });
  }
}
