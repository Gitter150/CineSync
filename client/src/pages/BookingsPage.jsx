import { useEffect, useState } from 'react';
import { Trash2, Ticket } from 'lucide-react';
import { api } from '../services/api';

export default function BookingsPage({ currentUser }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const { bookings: data } = await api.getBookings(currentUser);
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [currentUser]);

  const handleCancel = async (bookingId) => {
    try {
      await api.cancelBooking(bookingId);
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container">
      <div className="theatre-card">
        <div className="theatre-header">
          <div>
            <h2>My Bookings ({currentUser})</h2>
            <p className="theatre-meta">
              Confirmed reservations stored in MongoDB. Cancelling releases seats in real time.
            </p>
          </div>
        </div>

        {error && <p style={{ color: '#fda4af', marginBottom: '1rem' }}>{error}</p>}

        {loading ? (
          <p className="empty-state">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="empty-state">
            No bookings yet for {currentUser}. Go to the Theatre tab to reserve seats!
          </p>
        ) : (
          <div className="bookings-list">
            {bookings.map((booking) => (
              <div className="booking-item" key={booking._id}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                    <Ticket size={16} color="#22d3ee" />
                    Booking #{booking._id.slice(-6).toUpperCase()}
                    <span style={{ color: '#34d399', fontSize: '0.8rem', fontWeight: 600 }}>
                      • Confirmed
                    </span>
                  </div>
                  <div className="booking-seats">
                    {booking.seats.map((seat) => (
                      <span className="seat-pill" key={seat}>
                        {seat}
                      </span>
                    ))}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.45rem' }}>
                    Booked on {new Date(booking.createdAt).toLocaleString()}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    ₹{booking.totalAmount}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleCancel(booking._id)}
                  >
                    <Trash2 size={15} />
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
