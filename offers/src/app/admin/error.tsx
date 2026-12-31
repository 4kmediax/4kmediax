"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="px-5 py-16">
      <h1 className="text-2xl font-bold">This page could not load.</h1>
      <p className="my-4 text-soft">The database may be unavailable. Nothing was changed.</p>
      <button className="btn btn-brand" onClick={reset}>Try again</button>
    </div>
  );
}
