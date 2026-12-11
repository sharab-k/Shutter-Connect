import { Link, useParams } from 'react-router-dom';
import { Settings as Cog } from 'lucide-react';
import { Avatar, EmptyState, Stars } from '../../components/ui';
import { useStore } from '../../store/AppStore';
import { timeAgo } from '../../lib/utils';
import { usernameOf } from '../../lib/social';

/** Simple public client profile: photo, username, short bio and reviews left by photographers. */
export default function ClientProfile() {
  const { id } = useParams();
  const { db, user, clientRating } = useStore();
  const c = db.users.find((u) => u.id === id && u.role === 'client');
  if (!c) return <EmptyState icon={<Cog />} title="Profile not found" action={<Link to="/app" className="btn btn-primary">Back</Link>} />;
  const mine = user?.id === c.id;
  const cr = clientRating(c.id);
  const reviews = db.reviews.filter((r) => r.toId === c.id && r.fromRole === 'photographer').sort((a, b) => b.at - a.at);
  return (
    <div className="mx-auto max-w-xl">
      <section className="card flex flex-col items-center px-6 pb-8 pt-10 text-center">
        <Avatar name={c.name} src={c.avatar} size={132} />
        <h1 className="mt-5 text-2xl font-bold">{c.name}</h1>
        <p className="text-slate-500">@{usernameOf(c)}</p>
        {c.bio ? <p className="mt-4 max-w-sm text-slate-700">{c.bio}</p> : mine && <p className="mt-4 text-sm text-slate-400">Add a short bio so photographers know who they're meeting.</p>}
        {cr.count > 0 && <p className="mt-4 flex items-center gap-2 text-sm"><Stars value={cr.avg} /> <b>{cr.avg.toFixed(1)}</b> · {cr.count} review{cr.count > 1 && 's'}</p>}
        {mine && <Link to="/app/settings" className="btn btn-outline mt-6"><Cog size={16} /> Edit profile</Link>}
      </section>

      <h2 className="mb-3 mt-8 text-lg font-extrabold">Reviews from photographers</h2>
      {reviews.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-center text-sm text-slate-500">No reviews yet. Photographers can review after a completed booking.</p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="card p-4">
              <div className="flex items-center justify-between"><b className="text-sm">{r.fromName}</b><Stars value={r.rating} /></div>
              <p className="mt-1.5 text-sm text-slate-700">{r.text}</p>
              <p className="mt-1 text-xs text-slate-400">{timeAgo(r.at)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
