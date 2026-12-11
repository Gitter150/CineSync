import { CheckCircle2 } from 'lucide-react';

export default function BookingSummary({
  selectedSeats,
  onConfirm,
  onClearSelection,
  submitting,
}) {
  const totalAmount = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);

  return (
    <aside className="summary-card">
      <h3>Booking Summary</h3>

      {selectedSeats.length === 0 ? (
        <p className="empty-state">
          Click any available seat to hold it in real time. Other users will immediately see it locked.
        </p>
      ) : (
        <>
          <div className="selected-list">
            {selectedSeats.map((seat) => (
              <span className="seat-pill" key={seat.seatNumber}>
                {seat.seatNumber} • ₹{seat.price}
              </span>
            ))}
          </div>

          <div className="summary-row">
            <span>Seats ({selectedSeats.length})</span>
            <span>₹{totalAmount}</span>
          </div>
          <div className="summary-row">
            <span>Status</span>
            <span style={{ color: '#22d3ee' }}>Held for you</span>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <span>₹{totalAmount}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onConfirm}
              disabled={submitting}
            >
              <CheckCircle2 size={17} />
              {submitting ? 'Confirming...' : 'Confirm Booking'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClearSelection}
              disabled={submitting}
            >
              Release Selected
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
