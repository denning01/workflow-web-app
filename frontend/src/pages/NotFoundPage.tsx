import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fade-in">
      <div className="font-display text-8xl font-bold text-slate-200 dark:text-slate-800 mb-2">
        404
      </div>
      <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-2">
        Page Not Found
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-xs">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/">
        <Button>Back to Applications</Button>
      </Link>
    </div>
  );
}
