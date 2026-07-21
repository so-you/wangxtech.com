import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ??
    requestHeaders.get("host") ??
    "wangxtech.com";
  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (host.includes("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;

  return {
    metadataBase: new URL(origin),
    title: "上海网橙｜企业数字化与人工智能技术服务",
    description:
      "上海网橙信息技术有限公司，以软件、数字技术与人工智能，助力企业数字化与智能化转型。",
    icons: {
      icon: "/brand/wangcheng-logo-symbol.png",
      shortcut: "/brand/wangcheng-logo-symbol.png",
    },
    openGraph: {
      title: "上海网橙｜面向产业场景，构建可落地的智能能力",
      description: "深入工业数字化与企业智能化场景，提供端到端技术服务。",
      locale: "zh_CN",
      type: "website",
      images: [{ url: `${origin}/og.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: "上海网橙｜面向产业场景，构建可落地的智能能力",
      description: "深入工业数字化与企业智能化场景，提供端到端技术服务。",
      images: [`${origin}/og.png`],
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
