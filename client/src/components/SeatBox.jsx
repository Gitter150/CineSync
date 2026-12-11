import { Lock } from 'lucide-react';

export default function SeatBox({ seat, currentUser, onToggleSeat, disabled }) {
  const isMine = seat.status === 'reserved' && seat.heldBy === currentUser;
  const isHeldByOther = seat.status === 'reserved' && seat.heldBy !== currentUser;
  const isBooked = seat.status === 'booked';

  let stateClass = 'available';
  let ownerLabel = '';
  let title = `${seat.seatNumber} (${seat.tier} • ₹${seat.price}) - Available`;

  if (isMine) {
    stateClass = 'mine';
    ownerLabel = 'You';
    title = `${seat.seatNumber} - Selected by you (click to release)`;
  } else if (isHeldByOther) {
    stateClass = 'held';
    ownerLabel = seat.heldBy;
    title = `${seat.seatNumber} - Held by ${seat.heldBy}`;
  } else if (isBooked) {
    stateClass = 'booked';
    ownerLabel = seat.bookedBy;
    title = `${seat.seatNumber} - Booked by ${seat.bookedBy}`;
  }

  const isLocked = isHeldByOther || isBooked || disabled;

  return (
    <button
      type="button"
      className={`seat-box ${stateClass}`}
      onClick={() => onToggleSeat(seat)}
      disabled={isLocked}
      title={title}
    >
      <span>{seat.seatNumber}</span>
      {ownerLabel ? (
        <span className="seat-owner">{ownerLabel}</span>
      ) : (
        isHeldByOther && <Lock size={10} />
      )}
    </button>
  );
}
