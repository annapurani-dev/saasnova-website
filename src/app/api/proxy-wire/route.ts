import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get("url");

  if (!targetUrl) {
    return new NextResponse("Missing url parameter", { status: 400 });
  }

  // Security check: only allow approved partner / press wire domains
  const allowedHosts = ["einpresswire.com", "www.einpresswire.com", "saasify.ai", "www.saasify.ai"];
  try {
    const parsed = new URL(targetUrl);
    if (!allowedHosts.some((h) => parsed.hostname === h || parsed.hostname.endsWith(`.${h}`))) {
      return new NextResponse("Host not permitted for embedding", { status: 403 });
    }

    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (!response.ok) {
      return new NextResponse(`Failed to fetch remote page: ${response.status}`, { status: response.status });
    }

    let html = await response.text();

    // Inject <base href="..."> into <head> so all relative images, scripts, and stylesheets resolve accurately
    const baseTag = `<base href="${parsed.origin}/" />`;
    if (html.includes("<head>")) {
      html = html.replace("<head>", `<head>${baseTag}`);
    } else if (html.includes("<head ")) {
      html = html.replace(/<head[^>]*>/, `$&${baseTag}`);
    }

    // Return HTML with headers that permit iframe embedding inside SaaSNova
    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Frame-Options": "SAMEORIGIN",
      },
    });
  } catch (err: any) {
    return new NextResponse(`Error proxying webpage: ${err?.message || "Unknown error"}`, { status: 500 });
  }
}
