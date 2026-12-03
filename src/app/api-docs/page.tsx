import type { Metadata } from "next";

export const metadata: Metadata = { title: "API documentation" };

// Swagger UI (loaded from a CDN) renders /openapi.json, which is also committed in public/.
export default function ApiDocs() {
  return (
    <div className="py-8">
      <h1 className="text-4xl">API documentation</h1>
      <p className="mt-2 max-w-2xl text-ink2">
        Interactive reference generated from <a className="font-semibold text-accent underline" href="/openapi.json">openapi.json</a>. Sign in on the site first to try authenticated endpoints, since they use the same session cookie.
      </p>
      <iframe
        title="Swagger UI"
        className="mt-6 h-[80dvh] w-full rounded-2xl border border-line bg-white"
        srcDoc={`<!doctype html><html><head><link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"></head><body style="margin:0"><div id="ui"></div><script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script><script>window.onload=()=>SwaggerUIBundle({url:"${"/openapi.json"}",dom_id:"#ui",deepLinking:false})</script></body></html>`}
      />
    </div>
  );
}
