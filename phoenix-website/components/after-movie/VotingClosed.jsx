export default function VotingClosed() {
  return (
    <div className="text-center border border-dashed border-border rounded-2xl p-8">
      <div className="text-3xl mb-2" aria-hidden>
        🔒
      </div>
      <div className="font-bold text-base mb-1">Voting is currently closed</div>
      <p className="text-muted text-[12.5px]">The Most Popular After Movie voting isn&apos;t open right now. Please check back later.</p>
    </div>
  );
}
