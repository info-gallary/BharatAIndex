"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { CodeBlock } from "./CodeBlock";

export function CodeTabs({ tabs }: { tabs: { label: string; lang?: string; code: string }[] }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {tabs.map((t, idx) => (
          <button
            key={t.label}
            onClick={() => setI(idx)}
            className={clsx(
              "rounded-md px-3 py-1.5 text-xs font-semibold transition",
              i === idx ? "bg-bharat-blue text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-bharat-blue"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <CodeBlock code={tabs[i].code} lang={tabs[i].lang} />
    </div>
  );
}
