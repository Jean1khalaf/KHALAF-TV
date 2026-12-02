import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OWNER = "Jean1khalaf";
const REPOSITORY = "KHALAF-TV";
const RELEASE_TAG = "android-tv";
const ASSET_NAME = "KHALAF-TV-Android-TV.apk";

export async function GET() {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPOSITORY}/releases/tags/${RELEASE_TAG}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "KHALAF-TV-Android-installer",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "The Android TV APK is not published yet. The first automatic build may still be running." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    const release = await response.json();
    const asset = Array.isArray(release.assets)
      ? release.assets.find((item: { name?: string }) => item.name === ASSET_NAME)
      : undefined;

    if (!asset?.browser_download_url) {
      return NextResponse.json(
        { error: "The Android TV release exists, but its APK asset is missing. Check the Android build workflow." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    const apk = await fetch(asset.browser_download_url, { cache: "no-store", redirect: "follow" });
    if (!apk.ok || !apk.body) {
      return NextResponse.json(
        { error: "The Android TV APK is published but cannot be downloaded right now." },
        { status: 502, headers: { "Cache-Control": "no-store" } },
      );
    }

    const headers = new Headers({
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Disposition": `attachment; filename="${ASSET_NAME}"`,
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "X-Content-Type-Options": "nosniff",
    });
    const length = apk.headers.get("content-length");
    if (length) headers.set("Content-Length", length);
    return new Response(apk.body, { status: 200, headers });
  } catch {
    return NextResponse.json(
      { error: "The Android TV download service is temporarily unavailable." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
