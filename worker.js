export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const password = env.SITE_PASSWORD;

    // If no password secret is set yet, block access safely
    if (!password) {
      return new Response("SITE_PASSWORD secret is not configured.", { status: 500 });
    }

    // Check if the user already has the valid login cookie
    const cookie = request.headers.get("Cookie") || "";
    if (cookie.includes(`site_auth=${password}`)) {
      return env.ASSETS.fetch(request);
    }

    // Handle password submission
    if (request.method === "POST") {
      const formData = await request.formData();
      if (formData.get("password") === password) {
        return new Response(null, {
          status: 302,
          headers: {
            "Location": url.pathname + url.search,
            "Set-Cookie": `site_auth=${password}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000`
          }
        });
      }
    }

    // Show clean password login screen
    const html = `<!DOCTYPE html>
    <html>
    <head>
      <title>RWP Tree Map - Login</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: -apple-system, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f0f4f1; }
        form { background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 4px 14px rgba(0,0,0,0.1); text-align: center; width: 300px; }
        h3 { margin-top: 0; color: #1b4332; }
        input { width: 100%; padding: 10px; margin: 12px 0; border: 1px solid #ccc; border-radius: 6px; box-sizing: border-box; font-size: 16px; }
        button { width: 100%; padding: 10px; background: #2d6a4f; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px; font-weight: 600; }
        button:hover { background: #1b4332; }
      </style>
    </head>
    <body>
      <form method="POST">
        <h3>RWP Tree Map</h3>
        <input type="password" name="password" placeholder="Enter map password" required autofocus>
        <button type="submit">Unlock Map</button>
      </form>
    </body>
    </html>`;

    return new Response(html, {
      status: 401,
      headers: { "Content-Type": "text/html" }
    });
  }
};
