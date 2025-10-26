import { Code2 } from 'lucide-react';

export default function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <span className="brand-mark"><Code2 className="size-5" aria-hidden="true" /></span>
      CodeTest
    </span>
  );
}
