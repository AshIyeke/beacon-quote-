"use client";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card max-w-xl">
      <h2 className="text-xl font-semibold">That didn&apos;t save</h2>
      <p className="mt-2 text-slate">
        {process.env.NODE_ENV === "development"
          ? error.message
          : "Check the fields (for example, the payment schedule must add up to 100%) and try again."}
      </p>
      <button onClick={reset} className="btn mt-4">Try again</button>
    </div>
  );
}
