import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 禁用 React Strict Mode，防止开发模式下组件双重渲染
  // 注意：生产环境不受影响，Strict Mode 仅在开发模式下启用
  reactStrictMode: false,
};

export default nextConfig;
