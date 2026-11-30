module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: { code: 405, message: 'POST 요청만 허용됩니다.', status: 'METHOD_NOT_ALLOWED' } });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: {
        code: 500,
        message: '서버 환경변수(GEMINI_API_KEY)가 설정되지 않았습니다.',
        status: 'MISSING_SERVER_API_KEY'
      }
    });
  }

  try {
    const modelName = 'gemini-3-flash-preview';
    const googleApiUrl = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){modelName}:generateContent?key=${apiKey}`;

    const { contents, systemInstruction, generationConfig } = req.body || {};

    const googleRes = await fetch(googleApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction,
        generationConfig
      })
    });

    const data = await googleRes.json();
    return res.status(googleRes.status).json(data);
  } catch (err) {
    return res.status(502).json({
      error: {
        code: 502,
        message: 'Gemini API 서버와 통신하는 중 오류가 발생했습니다.',
        status: 'PROXY_FETCH_ERROR'
      }
    });
  }
};
