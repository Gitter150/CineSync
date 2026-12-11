import SeatBox from './SeatBox';

export default function SeatGrid({ seats, currentUser, onToggleSeat, busySeat }) {
  // Group seats by row (A..F)
  const rowsMap = seats.reduce((acc, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {});

  const rowKeys = Object.keys(rowsMap).sort();

  return (
    <div>
      <div className="screen-bar">
        <div className="screen-curve" />
        <div className="screen-label">Screen This Way</div>
      </div>

      <div className="seat-rows">
        {rowKeys.map((rowKey) => {
          const rowSeats = rowsMap[rowKey].sort((a, b) => a.number - b.number);
          const tier = rowSeats[0]?.tier || '';
          const price = rowSeats[0]?.price || 0;

          return (
            <div className="seat-row" key={rowKey}>
              <span className="row-tier-tag">
                {tier} ₹{price}
              </span>
              <span className="row-label">{rowKey}</span>

              {rowSeats.map((seat, idx) => (
                <span key={seat.seatNumber} style={{ display: 'inline-flex', alignItems: 'center' }}>
                  {idx === 4 && <span className="seat-aisle" />}
                  <SeatBox
                    seat={seat}
                    currentUser={currentUser}
                    onToggleSeat={onToggleSeat}
                    disabled={busySeat === seat.seatNumber}
                  />
                </span>
              ))}
            </div>
          );
        })}
      </div>

      <div className="legend">
        <div className="legend-item">
          <span className="legend-swatch swatch-available" />
          Available
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-mine" />
          Selected by You
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-held" />
          Held by Another User
        </div>
        <div className="legend-item">
          <span className="legend-swatch swatch-booked" />
          Booked
        </div>
      </div>
    </div>
  );
}
