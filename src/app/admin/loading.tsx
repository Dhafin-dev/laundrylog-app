import React from "react";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#F5FBFB]">
      <div className="h-[68px] border-b border-[#E3E9EE] bg-white" />
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-8 lg:px-12">
        <div className="h-8 w-64 animate-pulse rounded-xl bg-[#E3E9EE]" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="h-28 animate-pulse rounded-[18px] bg-white border border-[#E3E9EE]" />
          <div className="h-28 animate-pulse rounded-[18px] bg-white border border-[#E3E9EE]" />
          <div className="h-28 animate-pulse rounded-[18px] bg-white border border-[#E3E9EE]" />
        </div>
        <div className="h-64 animate-pulse rounded-[20px] bg-white border border-[#E3E9EE]" />
      </div>
    </div>
  );
}
