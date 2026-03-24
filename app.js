/**
 * AI Image Generator
 * Powered by FLUX.2 [klein] 9B on Cloudflare Workers AI
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET") {
      return new Response(html, {
        headers: { "Content-Type": "text/html" }
      });
    }

    if (request.method === "POST") {
      return await handleGenerate(request, env);
    }

    return new Response("Method not allowed", { status: 405 });
  }
};

async function handleGenerate(request, env) {
  try {
    const formData = await request.formData();
    const prompt = formData.get("prompt");
    const width = formData.get("width") || "1024";
    const height = formData.get("height") || "1024";

    if (!prompt) {
      return jsonError("Please enter a prompt");
    }

    const accountId = "ba4047b60c7a96d74233b69c46831a61";
    const apiToken = env.CF_API_TOKEN || "cfat_iYnIArpG1S1p1ejLNkN9JoFf94T8weVbBH8IfcUHef5691f5";

    // Use REST API instead of Workers AI binding
    const form = new FormData();
    form.append('prompt', prompt);
    form.append('width', width.toString());
    form.append('height', height.toString());

    const formResponse = new Response(form);
    const formStream = formResponse.body;
    const formContentType = formResponse.headers.get('content-type');

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-2-klein-9b`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': formContentType
        },
        body: formStream
      }
    );

    const result = await response.json();

    if (!result.success) {
      return jsonError(result.errors?.[0]?.message || 'AI generation failed');
    }

    return new Response(JSON.stringify({
      success: true,
      image: `data:image/png;base64,${result.result.image}`
    }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (e) {
    return jsonError(e.message);
  }
}

function jsonError(msg) {
  return new Response(JSON.stringify({ error: msg }), {
    status: 400,
    headers: { "Content-Type": "application/json" }
  });
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Image Generator | Create Stunning Images</title>
  <meta name="description" content="Generate stunning images from text prompts using AI. Powered by FLUX.2 model.">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
    }
    .container {
      background: rgba(255,255,255,0.95);
      border-radius: 24px;
      padding: 40px;
      max-width: 700px;
      width: 100%;
      box-shadow: 0 25px 80px rgba(0,0,0,0.4);
    }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { font-size: 48px; margin-bottom: 10px; }
    h1 { color: #1a1a2e; margin-bottom: 8px; font-size: 28px; }
    .tagline { color: #666; font-size: 15px; }
    .model-badge {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 12px;
      display: inline-block;
      margin-top: 15px;
      font-weight: 500;
    }
    .input-group { margin-bottom: 20px; }
    .input-group label { 
      display: block; 
      font-size: 13px; 
      color: #333; 
      margin-bottom: 10px; 
      font-weight: 500;
    }
    textarea {
      width: 100%;
      padding: 16px;
      border: 2px solid #e5e7eb;
      border-radius: 14px;
      font-size: 15px;
      resize: vertical;
      min-height: 100px;
      font-family: inherit;
      transition: border-color 0.3s;
    }
    textarea:focus { outline: none; border-color: #667eea; }
    .options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 25px;
    }
    .option-group label { 
      display: block; 
      font-size: 13px; 
      color: #333; 
      margin-bottom: 8px; 
      font-weight: 500;
    }
    .option-group select {
      width: 100%;
      padding: 12px;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      font-size: 14px;
      background: white;
      cursor: pointer;
    }
    .btn {
      width: 100%;
      padding: 18px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 14px;
      font-size: 17px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      box-shadow: 0 4px 15px rgba(102,126,234,0.4);
    }
    .btn:hover { 
      transform: translateY(-2px); 
      box-shadow: 0 6px 20px rgba(102,126,234,0.5);
    }
    .btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
    
    .result {
      margin-top: 30px;
      display: none;
      animation: fadeIn 0.5s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .result.show { display: block; }
    .result-img {
      width: 100%;
      border-radius: 16px;
      box-shadow: 0 15px 40px rgba(0,0,0,0.3);
    }
    .download-btn {
      display: block;
      width: 100%;
      padding: 14px;
      background: #10b981;
      color: white;
      text-align: center;
      text-decoration: none;
      border-radius: 12px;
      margin-top: 20px;
      font-weight: 600;
      font-size: 15px;
      transition: background 0.2s;
    }
    .download-btn:hover { background: #059669; }
    
    .loading {
      text-align: center;
      padding: 50px;
    }
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #e5e7eb;
      border-top-color: #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .loading-text { color: #666; font-size: 15px; }
    
    .error {
      background: #fef2f2;
      color: #dc2626;
      padding: 16px;
      border-radius: 12px;
      margin-top: 20px;
      font-size: 14px;
    }
    
    .examples {
      margin-top: 25px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 14px;
    }
    .examples-title {
      font-size: 12px;
      color: #666;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .example-tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .example-tag {
      background: white;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 13px;
      color: #667eea;
      cursor: pointer;
      border: 1px solid #e5e7eb;
      transition: all 0.2s;
    }
    .example-tag:hover {
      background: #667eea;
      color: white;
      border-color: #667eea;
    }
    
    .footer {
      text-align: center;
      margin-top: 30px;
      font-size: 12px;
      color: #999;
    }
    
    .stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 15px;
      text-align: center;
    }
    .stat { padding: 10px; background: #f8f9fa; border-radius: 8px; }
    .stat-value { font-size: 16px; font-weight: bold; color: #667eea; }
    .stat-label { font-size: 11px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">🎨</div>
      <h1>AI Image Generator</h1>
      <p class="tagline">Transform your imagination into stunning visuals</p>
      <span class="model-badge">Powered by FLUX.2 [klein]</span>
    </div>
    
    <div class="input-group">
      <label>Describe your image</label>
      <textarea id="prompt" placeholder="A majestic lion in a golden savanna at sunset, cinematic lighting, hyper-realistic..."></textarea>
    </div>
    
    <div class="options">
      <div class="option-group">
        <label>Width</label>
        <select id="width">
          <option value="512">512px (Free)</option>
          <option value="768">768px</option>
          <option value="1024" selected>1024px</option>
          <option value="1536">1536px</option>
        </select>
      </div>
      <div class="option-group">
        <label>Height</label>
        <select id="height">
          <option value="512">512px (Free)</option>
          <option value="768">768px</option>
          <option value="1024" selected>1024px</option>
          <option value="1536">1536px</option>
        </select>
      </div>
    </div>
    
    <button class="btn" id="generateBtn" onclick="generateImage()">✨ Generate Image</button>
    
    <div class="error" id="error" style="display: none;"></div>
    
    <div class="result" id="result"></div>
    
    <div class="examples">
      <div class="examples-title">Try these prompts</div>
      <div class="example-tags">
        <span class="example-tag" onclick="setPrompt('A futuristic city with flying cars and neon lights')">Futuristic City</span>
        <span class="example-tag" onclick="setPrompt('A cozy coffee shop with warm lighting, rainy outside')">Cozy Cafe</span>
        <span class="example-tag" onclick="setPrompt('An astronaut floating in space with Earth in background')">Astronaut</span>
        <span class="example-tag" onclick="setPrompt('A majestic dragon perched on a castle tower')">Dragon</span>
        <span class="example-tag" onclick="setPrompt('Underwater scene with colorful coral and fish')">Underwater</span>
      </div>
    </div>
    
    <div class="footer">
      <div class="stats">
        <div class="stat">
          <div class="stat-value">$0.015</div>
          <div class="stat-label">First MP</div>
        </div>
        <div class="stat">
          <div class="stat-value">10K/day</div>
          <div class="stat-label">Free Tier</div>
        </div>
      </div>
    </div>
  </div>

  <script>
    function setPrompt(text) {
      document.getElementById('prompt').value = text;
    }
    
    async function generateImage() {
      const prompt = document.getElementById('prompt').value.trim();
      if (!prompt) {
        showError('Please enter a prompt');
        return;
      }
      
      const btn = document.getElementById('generateBtn');
      const result = document.getElementById('result');
      
      btn.disabled = true;
      btn.textContent = '🎨 Creating...';
      hideError();
      result.classList.remove('show');
      
      result.innerHTML = '<div class="loading"><div class="spinner"></div><p class="loading-text">Generating your image...</p></div>';
      result.classList.add('show');
      
      try {
        const formData = new FormData();
        formData.append('prompt', prompt);
        formData.append('width', document.getElementById('width').value);
        formData.append('height', document.getElementById('height').value);
        
        const response = await fetch('/', { method: 'POST', body: formData });
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error || 'Generation failed');
        
        result.innerHTML = \`
          <img class="result-img" src="\${data.image}" alt="AI Generated Image">
          <a class="download-btn" href="\${data.image}" download="ai-image-\${Date.now()}.png">📥 Download Image</a>
        \`;
        
      } catch (err) {
        showError(err.message);
        result.classList.remove('show');
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ Generate Image';
      }
    }
    
    function showError(msg) {
      const el = document.getElementById('error');
      el.textContent = msg;
      el.style.display = 'block';
    }
    
    function hideError() {
      document.getElementById('error').style.display = 'none';
    }
  </script>
</body>
</html>`;
