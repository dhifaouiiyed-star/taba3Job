import { Link } from 'react-router';
import Wordmark from '../components/Wordmark';

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col px-5 py-8 sm:px-10">
      <Link to="/" aria-label="taba3Job home">
        <Wordmark className="text-3xl" />
      </Link>
      <div className="flex flex-1 flex-col items-start justify-center">
        <p className="label-mono">Error 404 / Unknown destination</p>
        <h1 className="mt-4 font-display text-[clamp(4rem,14vw,11rem)] leading-[0.85] tracking-tight">
          This stop <br />
          <em className="text-signal">does not exist.</em>
        </h1>
        <Link to="/" className="btn-primary mt-12">
          Back to the line
        </Link>
      </div>
    </div>
  );
}
